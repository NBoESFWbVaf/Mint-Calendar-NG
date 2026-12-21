// -*- mode: js; js-indent-level: 4; indent-tabs-mode: nil -*-

const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Lang = imports.lang;
const St = imports.gi.St;
const Signals = imports.signals;
const Pango = imports.gi.Pango;
const Cinnamon = imports.gi.Cinnamon;
const Settings = imports.ui.settings;
const Atk = imports.gi.Atk;
const Gtk = imports.gi.Gtk;
const CinnamonDesktop = imports.gi.CinnamonDesktop;
const Separator = imports.ui.separator;
const Main = imports.ui.main;
const Util = imports.misc.util;
const Mainloop = imports.mainloop;
const Interfaces = imports.misc.interfaces;

const STATUS_UNKNOWN = 0;
const STATUS_NO_CALENDARS = 1;
const STATUS_HAS_CALENDARS = 2;

// TODO: this is duplicated from applet.js
const DATE_FORMAT_FULL = CinnamonDesktop.WallClock.lctime_format("cinnamon", _("%A, %B %-e, %Y"));
const DAY_FORMAT = CinnamonDesktop.WallClock.lctime_format("cinnamon", "%A");

// https://www.w3schools.com/charsets/ref_utf_geometric.asp
const ARROW_SEPARATOR = " – "

function _getClockensteinDbPath() {
    return GLib.build_filenamev([GLib.get_user_data_dir(), "clockenstein", "calendars.db"]);
}

function _clockensteinDbExists() {
    try {
        return Gio.File.new_for_path(_getClockensteinDbPath()).query_exists(null);
    } catch (e) {
        return false;
    }
}

function _detectCalendarBackend(backendSettings) {
    try {
        if (backendSettings && backendSettings.settings_schema) {
            let schema = backendSettings.settings_schema;
            if (schema.has_key("calendar-backend")) {
                let val = (backendSettings.get_string("calendar-backend") || "").trim().toLowerCase();
                if (val === "clockenstein" || val === "eds") {
                    return val;
                }
            }
            if (schema.has_key("calendar-event-backend")) {
                let val = (backendSettings.get_string("calendar-event-backend") || "").trim().toLowerCase();
                if (val === "clockenstein" || val === "eds") {
                    return val;
                }
            }
        }
    } catch (e) {}

    // Fallback auto-detection for Linux Mint 27+ environments without explicit GSettings key
    try {
        if (_clockensteinDbExists()) {
            return "clockenstein";
        }
        if (GLib.find_program_in_path("clockenstein-calendar") !== null &&
            GLib.find_program_in_path("gnome-calendar") === null) {
            return "clockenstein";
        }
    } catch (e) {}

    return "eds";
}

function _normalizeHexColor(raw) {
    if (!raw) return "";
    let s = String(raw).trim().toLowerCase();
    // 12-digit EDS hex #rrrrggggbbbb -> #rrggbb
    let m12 = /^#([0-9a-f]{2})[0-9a-f]{2}([0-9a-f]{2})[0-9a-f]{2}([0-9a-f]{2})[0-9a-f]{2}$/.exec(s);
    if (m12) return "#" + m12[1] + m12[2] + m12[3];
    // 8-digit hex #rrggbbaa -> #rrggbb
    let m8 = /^#([0-9a-f]{6})[0-9a-f]{2}$/.exec(s);
    if (m8) return "#" + m8[1];
    // 6-digit hex
    let m6 = /^#([0-9a-f]{6})$/.exec(s);
    if (m6) return "#" + m6[1];
    // 3-digit hex
    let m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(s);
    if (m3) return "#" + m3[1] + m3[1] + m3[2] + m3[2] + m3[3] + m3[3];
    // rgb(r,g,b)
    let mRgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(s);
    if (mRgb) {
        const hex2 = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, "0");
        return "#" + hex2(mRgb[1]) + hex2(mRgb[2]) + hex2(mRgb[3]);
    }
    return s;
}

function _hexToRgb(hex) {
    let m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(hex || "");
    if (!m) return null;
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

// Read-only SQLite schema-introspecting reader for Linux Mint 27 Clockenstein calendars.db
const _CLOCKENSTEIN_PY_SCRIPT = [
    'import json, sqlite3, sys',
    'from urllib.parse import quote',
    'try:',
    '    db_path = sys.argv[1]',
    '    uri = "file:" + quote(db_path, safe="/:") + "?mode=ro"',
    '    conn = sqlite3.connect(uri, uri=True, timeout=1.0)',
    '    conn.row_factory = sqlite3.Row',
    '    cur = conn.cursor()',
    '    q = chr(34)',
    '    tables = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type=? AND name NOT LIKE ?", ("table", "sqlite_%"))]',
    '    cals = []',
    '    event_to_cal = {}',
    '    cal_by_id = {}',
    '    cal_id_cols = ("id", "uid", "calendar_id", "source_id")',
    '    cal_name_cols = ("name", "display_name", "title", "label", "summary")',
    '    cal_color_cols = ("color", "colour", "hex_color", "bg_color")',
    '    cal_enabled_cols = ("enabled", "visible", "active", "selected")',
    '    for tbl in tables:',
    '        tl = tbl.lower()',
    '        if "event" in tl or "alarm" in tl or "remind" in tl or "attendee" in tl or "recur" in tl:',
    '            continue',
    '        stbl = tbl.replace(q, q + q)',
    '        cols = [r[1] for r in cur.execute("PRAGMA table_info(" + q + stbl + q + ")")]',
    '        col_map = {c.lower(): c for c in cols}',
    '        name_col = next((col_map[c] for c in cal_name_cols if c in col_map), None)',
    '        color_col = next((col_map[c] for c in cal_color_cols if c in col_map), None)',
    '        id_col = next((col_map[c] for c in cal_id_cols if c in col_map), None)',
    '        if not name_col or (not color_col and not id_col):',
    '            continue',
    '        if "calendar" not in tl and not color_col:',
    '            continue',
    '        en_col = next((col_map[c] for c in cal_enabled_cols if c in col_map), None)',
    '        sel = [q + name_col + q + " AS _n"]',
    '        if id_col:',
    '            sel.append(q + id_col + q + " AS _id")',
    '        if color_col:',
    '            sel.append(q + color_col + q + " AS _c")',
    '        if en_col:',
    '            sel.append(q + en_col + q + " AS _e")',
    '        for row in cur.execute("SELECT " + ", ".join(sel) + " FROM " + q + stbl + q):',
    '            name = row["_n"]',
    '            if not name:',
    '                continue',
    '            cid = str(row["_id"]) if id_col and row["_id"] is not None else ""',
    '            color = str(row["_c"]) if color_col and row["_c"] is not None else ""',
    '            en = True',
    '            if en_col and row["_e"] is not None:',
    '                en = bool(row["_e"])',
    '            sname = str(name)',
    '            cals.append({"id": cid, "name": sname, "color": color, "enabled": en})',
    '            if cid:',
    '                cal_by_id[cid] = sname',
    '    ev_cal_cols = ("calendar_id", "calendar_uid", "cal_id", "source_id")',
    '    ev_id_cols = ("uid", "ical_uid", "event_id", "id")',
    '    if cal_by_id:',
    '        for tbl in tables:',
    '            tl = tbl.lower()',
    '            if "calendar" in tl and "event" not in tl:',
    '                continue',
    '            stbl = tbl.replace(q, q + q)',
    '            cols = [r[1] for r in cur.execute("PRAGMA table_info(" + q + stbl + q + ")")]',
    '            col_map = {c.lower(): c for c in cols}',
    '            ecal_col = next((col_map[c] for c in ev_cal_cols if c in col_map), None)',
    '            if not ecal_col:',
    '                continue',
    '            found_ev = [col_map[c] for c in ev_id_cols if c in col_map]',
    '            if not found_ev:',
    '                continue',
    '            sel = [q + ecal_col + q + " AS _cid"] + [q + c + q + " AS _k" + str(i) for i, c in enumerate(found_ev)]',
    '            for row in cur.execute("SELECT " + ", ".join(sel) + " FROM " + q + stbl + q + " LIMIT 5000"):',
    '                cid = str(row["_cid"]) if row["_cid"] is not None else ""',
    '                cname = cal_by_id.get(cid)',
    '                if not cname:',
    '                    continue',
    '                for i in range(len(found_ev)):',
    '                    val = row["_k" + str(i)]',
    '                    if val is not None and str(val):',
    '                        sv = str(val)',
    '                        event_to_cal[sv] = cname',
    '                        if cid:',
    '                            event_to_cal[cid + ":" + sv] = cname',
    '    conn.close()',
    '    print(json.dumps({"calendars": cals, "eventToCal": event_to_cal}, ensure_ascii=False))',
    'except Exception:',
    '    print("{}")'
].join("\n");

let _cachedClockensteinCatalog = null;
let _clockensteinDbSig = "";
let _clockensteinLastCheckUs = 0;
let _clockensteinLoading = false;
let _clockensteinCallbacks = [];

function _getClockensteinDbSignature(dbPath) {
    let parts = [];
    let paths = [dbPath, dbPath + "-wal"];
    for (let p of paths) {
        try {
            let f = Gio.File.new_for_path(p);
            if (f.query_exists(null)) {
                let info = f.query_info("time::modified,time::modified-usec,standard::size", Gio.FileQueryInfoFlags.NONE, null);
                parts.push(
                    info.get_attribute_uint64("time::modified") + "." +
                    info.get_attribute_uint32("time::modified-usec") + ":" +
                    info.get_size()
                );
            } else {
                parts.push("0");
            }
        } catch (e) {
            parts.push("0");
        }
    }
    return parts.join("|");
}

function _buildClockensteinCatalogFromJson(data) {
    let catalog = { byEventId: {}, byUid: {}, byColor: {}, entries: [] };
    if (!data || typeof data !== "object") {
        return catalog;
    }
    if (data.eventToCal && typeof data.eventToCal === "object") {
        for (let k in data.eventToCal) {
            if (data.eventToCal[k]) {
                catalog.byEventId[k] = String(data.eventToCal[k]);
            }
        }
    }
    if (Array.isArray(data.calendars)) {
        for (let cal of data.calendars) {
            if (!cal || !cal.name) continue;
            let name = String(cal.name);
            let uid = cal.id ? String(cal.id) : "";
            let enabled = cal.enabled !== false;
            if (uid) {
                catalog.byUid[uid] = name;
            }
            let norm = _normalizeHexColor(cal.color);
            if (norm) {
                if (enabled || !catalog.byColor[norm]) {
                    catalog.byColor[norm] = name;
                }
                catalog.entries.push({
                    uid: uid,
                    name: name,
                    color: norm,
                    rgb: _hexToRgb(norm),
                    enabled: enabled
                });
            }
        }
    }
    return catalog;
}

function _refreshClockensteinCatalogAsync(onUpdated) {
    let nowUs = GLib.get_monotonic_time();
    if (_cachedClockensteinCatalog !== null && (nowUs - _clockensteinLastCheckUs) < 2000000) {
        return;
    }
    _clockensteinLastCheckUs = nowUs;

    let dbPath = _getClockensteinDbPath();
    if (!Gio.File.new_for_path(dbPath).query_exists(null)) {
        return;
    }

    let sig = _getClockensteinDbSignature(dbPath);
    if (_cachedClockensteinCatalog !== null && sig === _clockensteinDbSig) {
        return;
    }

    if (typeof onUpdated === "function") {
        _clockensteinCallbacks.push(onUpdated);
    }

    if (_clockensteinLoading) {
        return;
    }

    if (GLib.find_program_in_path("python3") === null) {
        return;
    }

    _clockensteinLoading = true;
    let targetSig = sig;
    try {
        let proc = Gio.Subprocess.new(
            ["python3", "-c", _CLOCKENSTEIN_PY_SCRIPT, dbPath],
            Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE
        );
        proc.communicate_utf8_async(null, null, (subproc, res) => {
            _clockensteinLoading = false;
            let updated = false;
            try {
                let [ok, stdout] = subproc.communicate_utf8_finish(res);
                if (ok && stdout && stdout.trim()) {
                    let parsed = JSON.parse(stdout.trim());
                    _cachedClockensteinCatalog = _buildClockensteinCatalogFromJson(parsed);
                    _clockensteinDbSig = targetSig;
                    updated = true;
                }
            } catch (e) {}

            let cbs = _clockensteinCallbacks.slice();
            _clockensteinCallbacks = [];
            if (updated) {
                for (let cb of cbs) {
                    try { cb(); } catch (eCb) {}
                }
            }
        });
    } catch (e) {
        _clockensteinLoading = false;
        _clockensteinCallbacks = [];
    }
}

let _cachedEdsCatalog = null;

function _getEdsCalendarCatalog() {
    if (_cachedEdsCatalog !== null) {
        return _cachedEdsCatalog;
    }

    let catalog = { byEventId: {}, byUid: {}, byColor: {}, entries: [] };
    let scanDirs = [
        "/usr/share/evolution-data-server/ro-sources",
        "/etc/xdg/evolution/sources",
        GLib.build_filenamev([GLib.get_user_config_dir(), "evolution", "sources"]),
        GLib.build_filenamev([GLib.get_user_cache_dir(), "evolution", "sources"])
    ];

    const readSourceFile = (fullPath, fname) => {
        let uid = fname.slice(0, -7);
        try {
            let kf = new GLib.KeyFile();
            kf.load_from_file(fullPath, GLib.KeyFileFlags.NONE);
            if (!kf.has_group("Data Source")) return;

            let displayName = "";
            try {
                displayName = kf.get_locale_string("Data Source", "DisplayName", null) || "";
            } catch (e1) {
                try {
                    displayName = kf.get_string("Data Source", "DisplayName") || "";
                } catch (e2) {}
            }
            if (!displayName) return;

            let enabled = true;
            try {
                if (kf.has_key("Data Source", "Enabled")) {
                    enabled = kf.get_boolean("Data Source", "Enabled");
                }
            } catch (e3) {}

            catalog.byUid[uid] = displayName;

            if (kf.has_group("Calendar") && kf.has_key("Calendar", "Color")) {
                let rawColor = kf.get_string("Calendar", "Color");
                let norm = _normalizeHexColor(rawColor);
                if (norm) {
                    if (enabled || !catalog.byColor[norm]) {
                        catalog.byColor[norm] = displayName;
                    }
                    catalog.entries.push({
                        uid: uid,
                        name: displayName,
                        color: norm,
                        rgb: _hexToRgb(norm),
                        enabled: enabled
                    });
                }
            }
        } catch (eFile) {}
    };

    const scanDir = (dirPath, depth) => {
        try {
            let dirFile = Gio.File.new_for_path(dirPath);
            if (!dirFile.query_exists(null)) return;
            let enumerator = dirFile.enumerate_children("standard::name,standard::type", Gio.FileQueryInfoFlags.NONE, null);
            let info;
            while ((info = enumerator.next_file(null)) !== null) {
                let fname = info.get_name();
                if (!fname) continue;
                let fullPath = GLib.build_filenamev([dirPath, fname]);
                if (info.get_file_type() === Gio.FileType.DIRECTORY && depth < 1) {
                    scanDir(fullPath, depth + 1);
                } else if (fname.endsWith(".source")) {
                    readSourceFile(fullPath, fname);
                }
            }
            enumerator.close(null);
        } catch (eDir) {}
    };

    for (let dirPath of scanDirs) {
        scanDir(dirPath, 0);
    }

    _cachedEdsCatalog = catalog;
    return catalog;
}

function _lookupCalendarNameInCatalog(cat, event) {
    if (!cat) return "";
    if (event.id) {
        let idStr = String(event.id);
        if (cat.byEventId && cat.byEventId[idStr]) {
            return cat.byEventId[idStr];
        }
        let colonIdx = idStr.indexOf(":");
        if (colonIdx > 0 && cat.byEventId) {
            let afterColon = idStr.slice(colonIdx + 1);
            if (cat.byEventId[afterColon]) {
                return cat.byEventId[afterColon];
            }
        }
        for (let uid in cat.byUid) {
            if (!uid) continue;
            if (idStr === uid || idStr.startsWith(uid + ":") || idStr.startsWith(uid + "/")) {
                return cat.byUid[uid];
            }
        }
    }
    let norm = _normalizeHexColor(event.color);
    if (norm && cat.byColor[norm]) {
        return cat.byColor[norm];
    }
    let rgb = _hexToRgb(norm);
    if (rgb) {
        let bestName = "";
        let bestDist = 28;
        for (let entry of cat.entries) {
            if (!entry.rgb) continue;
            let dist = Math.abs(rgb[0] - entry.rgb[0]) + Math.abs(rgb[1] - entry.rgb[1]) + Math.abs(rgb[2] - entry.rgb[2]);
            if (dist < bestDist && (entry.enabled || !bestName)) {
                bestDist = dist;
                bestName = entry.name;
            }
        }
        if (bestName) return bestName;
    }
    return "";
}

function _resolveCalendarName(event, backend) {
    let preferClockenstein = backend === "clockenstein" ||
        (_cachedClockensteinCatalog !== null && _cachedClockensteinCatalog.entries.length > 0);
    let catalogs = preferClockenstein
        ? [_cachedClockensteinCatalog, _getEdsCalendarCatalog()]
        : [_getEdsCalendarCatalog(), _cachedClockensteinCatalog];

    for (let cat of catalogs) {
        let found = _lookupCalendarNameInCatalog(cat, event);
        if (found) return found;
    }
    return "";
}

function _formatShortMonthDay(gdate) {
    let str = gdate.format("%-e. %b");
    return str ? str.trim() : gdate.format("%x");
}

function locale_cap(str) {
    return str.charAt(0).toLocaleUpperCase() + str.slice(1);
}

function js_date_to_gdatetime(js_date) {
    let unix = js_date.getTime() / 1000; // getTime returns ms
    return GLib.DateTime.new_from_unix_local(unix);
}

function date_only(gdatetime) {
    let date = GLib.DateTime.new_local(
        gdatetime.get_year(),
        gdatetime.get_month(),
        gdatetime.get_day_of_month(), 0, 0, 0
    );

    return date;
}

function month_year_only(gdatetime) {
    let month_year_only = GLib.DateTime.new_local(
        gdatetime.get_year(),
        gdatetime.get_month(),
        1, 0, 0, 0
    );

    return month_year_only;
}

function format_timespan(timespan) {
    let minutes = Math.floor(timespan / GLib.TIME_SPAN_MINUTE);

    if (minutes < 10) {
        return ["imminent", _("Starting in a few minutes")];
    }

    if (minutes < 60) {
        return ["soon", _("Starting in %d minutes").format(minutes)];
    }

    let hours = Math.floor(minutes / 60);

    if (hours > 6) {
        let now = GLib.DateTime.new_now_local();
        let later = now.add_hours(hours);

        if (later.get_hour() > 18) {
            return ["", _("This evening")];
        }

        return ["", _("Starting later today")];
    }

    return ["", ngettext("In %d hour", "In %d hours", hours).format(hours)];
}


// GLib.DateTime.equal is broken
function dt_equals(dt1, dt2) {
    return dt1.to_unix() === dt2.to_unix();
}

class EventData {
    constructor(data_var, last_update_timestamp) {
        const [id, color, summary, all_day, start_time, end_time, mod_time] = data_var.deep_unpack();
        this.id = id;
        this.start = GLib.DateTime.new_from_unix_local(start_time);
        this.end = GLib.DateTime.new_from_unix_local(end_time);

        this.all_day = all_day;
        if (this.all_day) {
            // An all day event can be from 00:00 to 00:00 the next day, which will end up
            // causing it to appear for two days.
            this.end = this.end.add_seconds(-1);
        }
        if (this.end.compare(this.start) == -1) {
            // An all day event can be a single point in time at 00:00. The previous -1s
            // will cause it to appear all the following days in the current view.
            this.end = this.start;
        }
        this.start_date = date_only(this.start);
        if (!this.all_day && this.end.compare(this.start) == 1) {
            // A timed event ending at 00:00 doesn't occupy the day it ends on, but
            // keeps its real end time for display.
            this.end_date = date_only(this.end.add_seconds(-1));
        } else {
            this.end_date = date_only(this.end);
        }
        this.multi_day = !dt_equals(this.start_date, this.end_date);
        if (this.multi_day) {
            this.span = this.end_date.difference(this.start_date) / GLib.TIME_SPAN_DAY;
        } else {
            this.span = 1;
        }

        this.summary = summary;
        this.color = color;
        // This is the time_t for when event was last modified by e-d-s
        this.modified = mod_time;
        // This is the last monotonic time we contacted our server to update our events. This
        // is used to cull deleted events.
        this.last_update_timetamp = last_update_timestamp;
    }

    starts_on_day(date) {
        return dt_equals(date_only(date), this.start_date);
    }

    ends_on_day(date) {
        return dt_equals(date_only(date), this.end_date);
    }

    started_before_day(date) {
        return date_only(date).difference(this.start_date) > 0;
    }

    ended_before_day(date) {
        return date_only(date).difference(this.end_date) > 0;
    }

    ends_after_day(date) {
        return date_only(date).difference(this.end_date) < 0;
    }

    started_after_day(date) {
        return date_only(date).difference(this.start_date) < 0;
    }

    started_before_and_ends_after(date) {
        return this.multi_day && this.started_before_day(date) && this.ends_after_day(date);
    }

    equal(other_event) {
        return this.id === other_event.id && this.modified === other_event.modified;
    }
}

class EventDataList {
    constructor(gdate_only) {
        // Timestamp gets updated any time events are added, removed of modified. The event list
        // compares this to the timestamp it recorded when it initially loaded the day's events.
        // is changed. It updates any time the events of this day are added, modified or removed.
        // This prompts the event list to completely reload the re-sorted event list.
        //
        // If the event list is updated and the timestamps haven't changed, only the variable details
        // of the events are updated - time till start, style changes, etc...
        this.timestamp = GLib.get_monotonic_time();
        this.gdate_only = gdate_only;
        this.length = 0;
        this._events = {};
    }

    add_or_update(event_data, last_update_timetamp) {
        let existing = this._events[event_data.id];

        if (existing === undefined) {
            this.length++;
        }

        if (existing !== undefined && event_data.equal(existing)) {
            existing.last_update_timetamp = last_update_timetamp;
            existing.color = event_data.color;
            return false;
        }

        this._events[event_data.id] = event_data;
        this.timestamp = GLib.get_monotonic_time();

        return true;
    }

    delete(id) {
        let existing = this._events[id];

        if (existing === undefined) {
            return false;
        }

        this.length --;
        delete this._events[id];

        this.timestamp = GLib.get_monotonic_time();
        return true;
    }

    cull_removed_events(last_update_timetamp) {
        let to_remove = [];
        for (let id in this._events) {
            if (this._events[id].last_update_timetamp < last_update_timetamp) {
                to_remove.push(id);
            }
        }

        if (to_remove.length === 0) {
            return false;
        }

        to_remove.forEach((id) => {
            this.delete(id);
        });

        return true;
    }

    get_event_list() {
        let now = GLib.DateTime.new_now_local();

        let events_as_array = [];
        for (let id in this._events) {
            events_as_array.push(this._events[id]);
        }

        // chrono order for non-current day
        events_as_array.sort((a, b) => {
            return a.start.to_unix() - b.start.to_unix();
        });

        if (!dt_equals(date_only(now), this.gdate_only)) {
            return events_as_array;
        }

        // for the current day keep all-day events just above the current or first pending event
        let all_days = [];
        let final_list = [];

        for (let i = 0; i < events_as_array.length; i++) {
            if (events_as_array[i].all_day) {
                all_days.push(events_as_array[i]);
            }
        }

        all_days.reverse();
        let all_days_inserted = false;

        for (let i = events_as_array.length - 1; i >= 0; i--) {
            let event = events_as_array[i];

            if (event.all_day && all_days_inserted) {
                break;
            }

            if (event.end.difference(now) < 0 && !all_days_inserted) {
                for (let j = 0; j < all_days.length ; j++) {
                    final_list.push(all_days[j]);
                }
                all_days_inserted = true;
            }

            final_list.push(event);
        }

        final_list.reverse();
        return final_list;
    }

    get_colors() {
        let color_set = [];

        for (let event of this.get_event_list()) {
            color_set.push(event.color);
        }

        return color_set;
    }
}

var EventsManager = class EventsManager {
    constructor(settings, desktop_settings) {
        this.settings = settings;
        this.desktop_settings = desktop_settings;
        this._calendar_server = null;
        this._backend_settings = null;
        try {
            this._backend_settings = new Gio.Settings({ schema_id: "org.cinnamon" });
        } catch (e) {
            this._backend_settings = null;
        }
        this._backend = _detectCalendarBackend(this._backend_settings);
        this._watch_backend_setting();
        this.current_month_year = null;
        this.current_selected_date = GLib.DateTime.new_from_unix_local(0);

        this.last_update_timestamp = 0;
        this.events_by_date = {};

        this._inited = false;
        this._cached_state = STATUS_UNKNOWN;

        this._gc_timer_id = 0;

        this._reload_id = 0;

        this._force_reload_pending = false;
        this._event_list = null;
    }

    _watch_backend_setting() {
        if (!this._backend_settings || !this._backend_settings.settings_schema) {
            return;
        }
        let schema = this._backend_settings.settings_schema;
        let keys = ["calendar-backend", "calendar-event-backend"];
        for (let key of keys) {
            try {
                if (schema.has_key(key)) {
                    this._backend_settings.connect("changed::" + key, () => {
                        let nextBackend = _detectCalendarBackend(this._backend_settings);
                        if (nextBackend !== this._backend) {
                            this._backend = nextBackend;
                            if (this._event_list && typeof this._event_list.set_backend === "function") {
                                this._event_list.set_backend(this._backend);
                            }
                        }
                    });
                }
            } catch (e) {}
        }
    }

    // 2. Guard Cinnamon.CalendarServerProxy
    start_events() {
        if (typeof Cinnamon.CalendarServerProxy === "undefined") {
            return;
        }
        if (this._calendar_server == null) {
            log("calendar-custom@meinapplet.org: Calendar events supported.")

            Cinnamon.CalendarServerProxy.new_for_bus(
                Gio.BusType.SESSION,
                Gio.DBusProxyFlags.NONE,
                "org.cinnamon.CalendarServer",
                "/org/cinnamon/CalendarServer",
                null,
                this._calendar_server_ready.bind(this)
            );
        }
    }

    log_dbus_error(e) {
        global.logError(`calendar-custom@meinapplet.org: Could not check for calendar event support: ${e.toString()}`);
    }

    _calendar_server_ready(obj, res) {
        try {
            this._calendar_server = Cinnamon.CalendarServerProxy.new_for_bus_finish(res);

            this._calendar_server.connect(
                "events-added-or-updated",
                this._handle_added_or_updated_events.bind(this)
            );

            this._calendar_server.connect(
                "events-removed",
                this._handle_removed_events.bind(this)
            );

            this._calendar_server.connect(
                "client-disappeared",
                this._handle_client_disappeared.bind(this)
            );

            this._calendar_server.connect(
                "notify::status",
                this._handle_status_notify.bind(this)
            );

            this._inited = true;

            this.emit("events-manager-ready");
        } catch (e) {
            log("could not connect to calendar server process: " + e);
            return;
        }
    }

    _stop_gc_timer() {
        if (this._gc_timer_id > 0) {
            Mainloop.source_remove(this._gc_timer_id);
            this._gc_timer_id = 0;
        }
    }

    _start_gc_timer() {
        this._stop_gc_timer();

        if (!this.is_active()) {
            return;
        }

        this._gc_timer_id = Mainloop.timeout_add_seconds(
            3, Lang.bind(this, this._perform_gc)
        );
    }

    _perform_gc() {
        let any_removed = false;
        for (let date in this.events_by_date) {
            if (this.events_by_date[date].cull_removed_events(this.last_update_timestamp)) {
                any_removed = true;
            }
        }

        if (any_removed) {
            this._event_list.set_events(this.events_by_date[this.current_selected_date.to_unix()] || null);
            this.emit("events-updated");
        }

        this._gc_timer_id = 0;
        return GLib.SOURCE_REMOVE;
    }

    _handle_added_or_updated_events(server, varray) {
        let changed = false;

        let events = varray.unpack();
        for (let n = 0; n < events.length; n++) {
            let data = new EventData(events[n], this.last_update_timestamp);
            // don't loop endlessly in case of a bugged event
            let escape = 0;
            let date_iter = date_only(data.start);
            do {
                let hash = date_iter.to_unix();

                if (this.events_by_date[hash] === undefined) {
                    this.events_by_date[hash] = new EventDataList(date_iter);
                }

                if (this.events_by_date[hash].add_or_update(data, this.last_update_timestamp)) {
                    if (dt_equals(date_iter, this.current_selected_date)) {
                        changed = true;
                    }
                }

                if (data.ends_on_day(date_iter) || escape == 50) {
                    break;
                }

                escape++;
                date_iter = date_iter.add_days(1);
            } while (true);
        }

        if (changed) {
            this._event_list.set_events(this.events_by_date[this.current_selected_date.to_unix()] || null);
        }

        this._start_gc_timer();
        this.emit("events-updated");
    }

    _handle_removed_events(server, uids_string) {
        let uids = uids_string.split("::");
        for (let hash in this.events_by_date) {
            let event_data_list = this.events_by_date[hash];

            for (let uid of uids) {
                event_data_list.delete(uid);
            }
        }

        this.queue_reload(false);

        this.emit("events-updated");
    }

    _handle_client_disappeared(server, uid) {
        // A calendar was removed/disabled. Instead of picking
        // specific matching events to remove, just rebuild the
        // entire list.
        this.events_by_date = {};
        this.queue_reload(true);
    }

    _handle_status_notify(server, pspec) {
        if (this._calendar_server.status === this._cached_state) {
            return;
        }

        // Never reload when the new status is STATUS_UNKNOWN - this
        // means the server name-owner disappeared, it doesn't mean
        // there are no calendars.
        if (this._calendar_server.status === STATUS_UNKNOWN) {
            return;
        }

        this._cached_state = this._calendar_server.status;
        this.queue_reload(true);
        this.emit("has-calendars-changed");
    }

    get_event_list() {
        if (this._event_list !== null) {
            return this._event_list;
        }

        this._event_list = new EventList(
            this.settings, this.desktop_settings, this._backend
        );

        return this._event_list;
    }

    fetch_month_events(month_year, force) {
        let changed_month = this.current_month_year === null || !dt_equals(month_year, this.current_month_year);

        if (!changed_month && !force) {
            return;
        }
        this.current_month_year = month_year;

        if (changed_month) {
            this.events_by_date = {};
        }

        // get first day of month
        let day_one = month_year_only(month_year);
        let week_day = day_one.get_day_of_week();
        let week_start = Cinnamon.util_get_week_start();

        // Exact match with the 6-row (42-day) grid start
        let days_to_start = (7 + (week_day % 7) - week_start) % 7;
        let start = day_one.add_days(-days_to_start);
        // The calendar has 42 boxes
        let end = start.add_days(42).add_seconds(-1);

        this._calendar_server.call_set_time_range(
            start.to_unix(), end.to_unix(), force, null,
            this.call_finished.bind(this)
        );

        this.last_update_timestamp = GLib.get_monotonic_time();
    }

    call_finished(server, res) {
        try {
            this._calendar_server.call_set_time_range_finish(res);
        } catch (e) {
            log(e);
        }
    }

    _cancel_reload() {
        if (this._reload_id > 0) {
            Mainloop.source_remove(this._reload_id);
            this._reload_id = 0;
        }
    }

    queue_reload(force) {
        this._cancel_reload();

        if (force) {
            this._force_reload_pending = true;
        }

        this._reload_id = Mainloop.idle_add(Lang.bind(this, this._idle_do_reload));
    }

    _idle_do_reload() {
        this._reload_id = 0;

        let date = this.current_selected_date.to_unix() > 0 ?
            new Date(this.current_selected_date.to_unix() * 1000) : new Date();

        this.select_date(date, this._force_reload_pending);
        this._force_reload_pending = false;

        return GLib.SOURCE_REMOVE;
    }

    select_date(date, force) {
        if (!this.is_active()) {
            return;
        }

        // date is a js Date(). Eventually the calendar side should use
        // GDateTime, but for now we'll convert it here - it's a bit more
        // useful for dealing with events.
        let gdate = js_date_to_gdatetime(date);

        let gdate_only = date_only(gdate);
        let month_year = month_year_only(gdate_only);
        this.fetch_month_events(month_year, force);

        this._event_list.set_date(gdate_only);

        let delay_no_events_box = this.current_selected_date === null;
        if (this.current_selected_date !== null) {
            let new_month = !dt_equals(month_year_only(this.current_selected_date),
                                       month_year_only(gdate_only));
            delay_no_events_box = new_month;
        }

        this.current_selected_date = gdate_only;

        let existing_event_list = this.events_by_date[gdate_only.to_unix()];
        if (existing_event_list !== undefined) {
            // log("---------------cache hit");
            this._event_list.set_events(existing_event_list, delay_no_events_box);
        } else {
            this._event_list.set_events(null, delay_no_events_box);
        }
    }

    get_colors_for_date(js_date) {
        let gdate = js_date_to_gdatetime(js_date);
        let gdate_only = date_only(gdate);

        let event_data_list = this.events_by_date[gdate_only.to_unix()];

        return event_data_list !== undefined ? event_data_list.get_colors() : null;
    }

    is_active() {
        if (!this._inited || !this.settings.getValue("show-events") ||
            this._calendar_server === null) {
            return false;
        }
        // Not blocking STATUS_UNKNOWN allows our calendar to remain
               // populated while the server is 'unowned' (sleeping), since
               // its cached property is set to 0 when its current owner exits.
        return this._calendar_server.status !== STATUS_NO_CALENDARS;
    }
}
Signals.addSignalMethods(EventsManager.prototype);

class EventList {
    constructor(settings, desktop_settings, backend) {
        this.settings = settings;
        this.backend = backend;
        this.selected_date = GLib.DateTime.new_now_local();
        this.desktop_settings = desktop_settings;
        this._no_events_timeout_id = 0;
        this._scroll_to_idle_id = 0;
        this._rows = [];
        this._current_event_data_list_timestamp = 0;
        this._calendar_found = false;
        this._resolved_calendar_app = null;
        this._palette = null;
        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }

        this.actor = new St.BoxLayout(
            {
                style_class: "custom-cal-events-pane",
                vertical: true,
                visible: false
            }
        );

        this._header_wrap = new St.BoxLayout(
            {
                style_class: "custom-cal-events-header",
                vertical: true,
                x_expand: true
            }
        );

        this._header_box = new St.BoxLayout(
            {
                style_class: "custom-cal-events-header-row",
                vertical: false,
                x_expand: true
            }
        );

        this.selected_date_label = new St.Label(
            {
                style_class: "custom-cal-events-date-label",
                reactive: false,
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.END
            }
        );
        this.selected_date_label.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;

        this.selected_date_label.connect("button-press-event", Lang.bind(this, (actor, event) => {
            if (event.get_button() == Clutter.BUTTON_PRIMARY) {
                this.launch_calendar(this.selected_date);
                return Clutter.EVENT_STOP;
            }
        }));

        this.event_count_label = new St.Label(
            {
                style_class: "custom-cal-events-count-label",
                text: "Keine Einträge",
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.END
            }
        );

        this.add_event_button = new St.Button(
            {
                style_class: "custom-cal-add-event-btn",
                reactive: false,
                can_focus: true,
                visible: false
            }
        );
        let add_event_inner = new St.BoxLayout(
            {
                style_class: "custom-cal-add-event-inner",
                vertical: false
            }
        );
        let add_event_icon = new St.Icon(
            {
                icon_name: "list-add-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 13,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        let add_event_label = new St.Label(
            {
                text: "Termin",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        add_event_inner.add_actor(add_event_icon);
        add_event_inner.add_actor(add_event_label);
        this.add_event_button.set_child(add_event_inner);
        this.add_event_button.connect("clicked", Lang.bind(this, () => {
            this.launch_calendar(this.selected_date);
        }));

        this._header_box.add(this.selected_date_label, { expand: true, x_fill: true });
        this._header_box.add(this.event_count_label, { expand: false, x_fill: false });
        this._header_box.add(this.add_event_button, { expand: false, x_fill: false, y_fill: false, y_align: St.Align.END });
        this._header_wrap.add_actor(this._header_box);

        // Variante C: Kontextbezogene Tages-Wetterprognose für das gewählte Datum
        this._day_weather_sep = new St.Bin(
            {
                style_class: "custom-cal-events-day-weather-sep",
                x_expand: true,
                visible: false
            }
        );
        this._header_wrap.add_actor(this._day_weather_sep);

        this._day_weather_row = new St.BoxLayout(
            {
                style_class: "custom-cal-events-day-weather",
                vertical: false,
                x_expand: true,
                visible: false
            }
        );
        this._day_weather_icon = new St.Icon(
            {
                icon_name: "weather-few-clouds-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 18,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_cond = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-cond",
                text: "",
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_cond.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        this._day_weather_precip = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-precip",
                text: "",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_temps = new St.Label(
            {
                style_class: "custom-cal-events-day-weather-temps",
                text: "",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        this._day_weather_row.add_actor(this._day_weather_icon);
        this._day_weather_row.add(this._day_weather_cond, { expand: true, x_fill: true });
        this._day_weather_row.add_actor(this._day_weather_temps);
        this._day_weather_row.add_actor(this._day_weather_precip);
        this._header_wrap.add_actor(this._day_weather_row);

        this.actor.add_actor(this._header_wrap);

        this.no_events_box = new St.BoxLayout(
            {
                style_class: "custom-cal-no-events-box",
                vertical: true,
                visible: false,
                x_align: Clutter.ActorAlign.CENTER,
                y_align: Clutter.ActorAlign.CENTER,
                y_expand: true
            }
        );

        this.no_events_button = new St.Button(
            {
                style_class: "custom-cal-no-events-button",
                reactive: false
            }
        );

        this._find_calendar_application();

        this.no_events_button.connect('clicked', Lang.bind(this, () => {
            this.launch_calendar(this.selected_date);
        }));

        let no_events_label = new St.Label(
            {
                style_class: "custom-cal-no-events-title",
                text: "Keine Termine",
                x_align: Clutter.ActorAlign.CENTER
            }
        );
        let no_events_sub = new St.Label(
            {
                style_class: "custom-cal-no-events-sub",
                text: "Für diesen Tag sind noch keine Ereignisse eingetragen.",
                x_align: Clutter.ActorAlign.CENTER
            }
        );
        let sub_text = no_events_sub.get_clutter_text();
        sub_text.line_wrap = true;
        sub_text.line_wrap_mode = Pango.WrapMode.WORD_CHAR;
        sub_text.ellipsize = Pango.EllipsizeMode.NONE;
        sub_text.line_alignment = Pango.Alignment.CENTER;

        let button_inner_box = new St.BoxLayout(
            {
                style_class: "custom-cal-no-events-btn-inner",
                vertical: false
            }
        );
        let cta_icon = new St.Icon(
            {
                icon_name: "list-add-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 13,
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        let cta_label = new St.Label(
            {
                text: "Ersten Termin erstellen",
                y_align: Clutter.ActorAlign.CENTER
            }
        );
        button_inner_box.add_actor(cta_icon);
        button_inner_box.add_actor(cta_label);
        this.no_events_button.add_actor(button_inner_box);

        this.no_events_box.add_actor(no_events_label);
        this.no_events_box.add_actor(no_events_sub);
        this.no_events_box.add(this.no_events_button, { x_fill: false, x_align: St.Align.MIDDLE });
        this.actor.add_actor(this.no_events_box);

        this.events_box = new St.BoxLayout(
            {
                style_class: 'custom-cal-events-container',
                vertical: true,
                accessible_role: Atk.Role.LIST
            }
        );
        this.events_scroll_box = new St.ScrollView(
            {
                style_class: 'custom-cal-events-scrollbox vfade',
                visible: false,
                hscrollbar_policy: St.PolicyType.NEVER,
                vscrollbar_policy: St.PolicyType.AUTOMATIC,
                enable_auto_scrolling: true
            }
        );

        let vscroll = this.events_scroll_box.get_vscroll_bar();
        vscroll.connect('scroll-start', Lang.bind(this, () => {
            this.emit("start-pass-events");
        }));
        vscroll.connect('scroll-stop', Lang.bind(this, () => {
            this.emit("stop-pass-events");
        }));

        this.events_scroll_box.add_actor(this.events_box);
        this.actor.add_actor(this.events_scroll_box);
    }

    launch_calendar(gdate) {
        let app = this._resolved_calendar_app || (this.backend === "clockenstein" ? "clockenstein-calendar" : "gnome-calendar");
        if (app === "clockenstein-calendar") {
            Util.trySpawn(["clockenstein-calendar", "--date=" + gdate.format("%F")], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "gnome-calendar") {
            Util.trySpawn(["gnome-calendar", "--date", gdate.format("%x")], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "evolution") {
            Util.trySpawn(["evolution", "-c", "calendar"], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "thunderbird") {
            Util.trySpawn(["thunderbird", "-calendar"], false);
            this.emit("launched-calendar");
            return;
        }
        if (app === "__default_app__" && this._default_calendar_app_info) {
            try {
                this._default_calendar_app_info.launch([], null);
                this.emit("launched-calendar");
                return;
            } catch (e) {}
        }

        Util.trySpawn(["gnome-calendar", "--date", gdate.format("%x")], false);
        this.emit("launched-calendar");
    }

    _apply_calendar_found(foundApp) {
        this._resolved_calendar_app = foundApp;
        this._calendar_found = foundApp !== null;
        this.selected_date_label.reactive = this._calendar_found;
        if (this.add_event_button) {
            this.add_event_button.visible = this._calendar_found;
            this.add_event_button.reactive = this._calendar_found;
        }
        if (this.no_events_button) {
            this.no_events_button.visible = this._calendar_found;
            this.no_events_button.reactive = this._calendar_found;
        }
        this._rows.forEach((row) => {
            if (typeof row.setClickable === "function") {
                row.setClickable(this._calendar_found);
            }
        });
    }

    _find_calendar_application() {
        const candidates = this.backend === "clockenstein"
            ? ["clockenstein-calendar", "gnome-calendar", "evolution", "thunderbird"]
            : ["gnome-calendar", "clockenstein-calendar", "evolution", "thunderbird"];
        this._resolved_calendar_app = null;
        this._default_calendar_app_info = null;
        this._calendar_found = false;
        this.selected_date_label.reactive = false;
        if (this.add_event_button) {
            this.add_event_button.visible = false;
            this.add_event_button.reactive = false;
        }
        if (this.no_events_button) {
            this.no_events_button.visible = false;
            this.no_events_button.reactive = false;
        }

        const tryNext = (idx) => {
            if (idx >= candidates.length) {
                try {
                    let appInfo = Gio.AppInfo.get_default_for_type("text/calendar", false);
                    if (appInfo) {
                        this._default_calendar_app_info = appInfo;
                        this._apply_calendar_found("__default_app__");
                        return;
                    }
                } catch (e) {}
                this._apply_calendar_found(null);
                return;
            }
            let prog = candidates[idx];
            if (typeof Cinnamon.find_program_in_path === "function") {
                Cinnamon.find_program_in_path(prog, (path) => {
                    if (path !== null) {
                        this._apply_calendar_found(prog);
                    } else {
                        tryNext(idx + 1);
                    }
                });
            } else {
                if (GLib.find_program_in_path(prog) !== null) {
                    this._apply_calendar_found(prog);
                } else {
                    tryNext(idx + 1);
                }
            }
        };

        tryNext(0);
    }

    set_backend(backend) {
        this.backend = backend;
        this._find_calendar_application();
        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _clockensteinLastCheckUs = 0;
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }
        this.refresh_calendar_names();
    }

    refresh_calendar_names() {
        this._rows.forEach((row) => {
            if (typeof row.refreshCalendarName === "function") {
                row.refreshCalendarName(this.backend);
            }
        });
    }

    setThemePalette(palette) {
        this._palette = palette;
        if (this.add_event_button) {
            if (palette && palette.accentReadableText) {
                this.add_event_button.set_style("color: " + palette.accentReadableText + ";");
            } else {
                this.add_event_button.set_style("");
            }
        }
        this._rows.forEach((row) => {
            if (typeof row.setThemePalette === "function") {
                row.setThemePalette(palette);
            }
        });
    }

    set_day_weather(dayWeather, weatherManager) {
        if (!this._day_weather_row) return;
        if (!dayWeather || !weatherManager) {
            if (this._day_weather_sep) this._day_weather_sep.hide();
            this._day_weather_row.hide();
            return;
        }
        if (typeof weatherManager.applyIcon === "function") {
            weatherManager.applyIcon(
                this._day_weather_icon,
                dayWeather.iconKey,
                dayWeather.iconName || "weather-few-clouds-symbolic"
            );
        } else {
            this._day_weather_icon.set_icon_name(dayWeather.iconName || "weather-few-clouds-symbolic");
        }
        this._day_weather_cond.set_text(dayWeather.label || "");
        this._day_weather_temps.set_text(
            weatherManager.formatTemp(dayWeather.tempMaxC) + " / " + weatherManager.formatTemp(dayWeather.tempMinC)
        );
        this._day_weather_precip.set_text(
            dayWeather.precipProb > 0 ? ("☂ " + dayWeather.precipProb + "%") : ""
        );
        if (this._day_weather_sep) this._day_weather_sep.show();
        this._day_weather_row.show();
    }

    set_date(gdate) {
        let today = date_only(GLib.DateTime.new_now_local());
        let target = date_only(gdate);
        let diffDays = Math.round(target.difference(today) / GLib.TIME_SPAN_DAY);
        let heading;
        if (diffDays === 0) {
            heading = "Heute";
        } else if (diffDays === 1) {
            heading = "Morgen";
        } else if (diffDays === 2) {
            heading = "Übermorgen";
        } else if (diffDays === -1) {
            heading = "Gestern";
        } else if (diffDays === -2) {
            heading = "Vorgestern";
        } else {
            heading = locale_cap(gdate.format(DATE_FORMAT_FULL));
        }
        this.selected_date_label.set_text(heading);
        this.selected_date = gdate;
    }

    set_events(event_data_list, delay_no_events_box) {
        if (this._scroll_to_idle_id > 0) {
            Mainloop.source_remove(this._scroll_to_idle_id);
            this._scroll_to_idle_id = 0;
        }

        if (this.backend === "clockenstein" || _clockensteinDbExists()) {
            _refreshClockensteinCatalogAsync(() => {
                this.refresh_calendar_names();
            });
        }

        if (event_data_list !== null && event_data_list.timestamp === this._current_event_data_list_timestamp) {
            this._rows.forEach((row) => {
                row.update_variations();
            });
            return;
        }

        this.events_box.get_children().forEach((actor) => {
            actor.destroy();
        });

        this._rows = [];

        if (this._no_events_timeout_id > 0) {
            Mainloop.source_remove(this._no_events_timeout_id);
            this._no_events_timeout_id = 0;
        }

        if (event_data_list === null) {
            this.event_count_label.set_text("Keine Einträge");
            this.events_scroll_box.hide();
            if (delay_no_events_box) {
                this._no_events_timeout_id = Mainloop.timeout_add(600, Lang.bind(this, function() {
                    this._no_events_timeout_id = 0;
                    this.no_events_box.show();
                    return GLib.SOURCE_REMOVE;
                }));
            } else {
                this.no_events_box.show();
            }

            this._current_event_data_list_timestamp = 0;
            return;
        }

        this._current_event_data_list_timestamp = event_data_list.timestamp;
        let events = event_data_list.get_event_list();
        if (events.length === 0) {
            this.event_count_label.set_text("Keine Einträge");
            this.events_scroll_box.hide();
            this.no_events_box.show();
            return;
        }

        this.no_events_box.hide();
        this.events_scroll_box.show();
        if (events.length === 1) {
            this.event_count_label.set_text("1 Termin");
        } else {
            this.event_count_label.set_text(events.length + " Termine");
        }

        let scroll_to_row = null;
        let first_row_done = false;

        for (let event_data of events) {
            if (first_row_done) {
                this.events_box.add_actor(new St.Bin({ style_class: "custom-cal-event-separator" }));
            }

            let row = new EventRow(
                event_data,
                this.selected_date,
                {
                    use_24h: this.desktop_settings.get_boolean("clock-use-24h"),
                    clickable: this._calendar_found,
                    palette: this._palette,
                    backend: this.backend
                }
            );

            row.connect("view-event", Lang.bind(this, (row, uuid) => {
                let app = this._resolved_calendar_app || (this.backend === "clockenstein" ? "clockenstein-calendar" : "gnome-calendar");
                if (app === "clockenstein-calendar") {
                    this.launch_calendar(this.selected_date);
                } else {
                    this.emit("launched-calendar");
                    Util.trySpawn(["gnome-calendar", "--uuid", uuid], false);
                }
            }));

            this.events_box.add_actor(row.actor);

            first_row_done = true;
            if (row.is_current_or_next && scroll_to_row === null) {
                scroll_to_row = row;
            }

            this._rows.push(row);
        }

        if (scroll_to_row == null) {
            return;
        }

        this._scroll_to_idle_id = Mainloop.idle_add(Lang.bind(this, function(row) {
            let vscroll = this.events_scroll_box.get_vscroll_bar();

            if (row != null) {
                let mid_position = row.actor.y + (row.actor.height / 2) - (this.events_box.height / 2);
                vscroll.get_adjustment().set_value(mid_position);
            } else {
                vscroll.get_adjustment().set_value(0);
            }

            this._scroll_to_idle_id = 0;
            return GLib.SOURCE_REMOVE;
        }, scroll_to_row));
    }
}
Signals.addSignalMethods(EventList.prototype);

class EventRow {
    constructor(event, date, params) {
        this.event = event;
        this.is_current_or_next = false;
        this.selected_date = date;
        this.use_24h = params.use_24h;
        this._palette = params.palette || null;
        this._backend = params.backend || "eds";
        this._clickable = !!params.clickable;
        this._calendarName = "";
        this.calendar_name_label = null;

        this.actor = new St.BoxLayout(
            {
                style_class: "custom-cal-event-row",
                vertical: true,
                reactive: true
            }
        );

        this.actor.connect("enter-event", Lang.bind(this, () => {
            this.actor.add_style_pseudo_class("hover");
        }));

        this.actor.connect("leave-event", Lang.bind(this, () => {
            this.actor.remove_style_pseudo_class("hover");
        }));

        this.actor.connect("button-press-event", Lang.bind(this, (actor, ev) => {
            if (this._clickable && ev.get_button() == Clutter.BUTTON_PRIMARY) {
                this.emit("view-event", this.event.id);
                return Clutter.EVENT_STOP;
            }
        }));

        let top_row = new St.BoxLayout(
            {
                style_class: "custom-cal-event-top-row",
                vertical: false,
                x_expand: true
            }
        );

        this._left_meta = new St.BoxLayout(
            {
                style_class: "custom-cal-event-meta-left",
                vertical: false,
                x_expand: true
            }
        );

        let markerColor = _normalizeHexColor(event.color) || event.color || "#6AA0BD";
        let color_marker = new St.Bin(
            {
                style_class: "custom-cal-event-color-marker",
                width: 8,
                height: 8,
                style: "background-color: " + markerColor + "; width: 8px; height: 8px; border-radius: 1px;"
            }
        );
        this._left_meta.add(color_marker, { y_fill: false, y_align: St.Align.MIDDLE });

        this.event_time = new St.Label(
            {
                x_align: Clutter.ActorAlign.START,
                y_align: Clutter.ActorAlign.CENTER,
                text: "",
                style_class: "custom-cal-event-time"
            }
        );
        this._left_meta.add_actor(this.event_time);

        this.refreshCalendarName(this._backend);

        top_row.add(this._left_meta, { expand: true, x_fill: true });

        this.countdown_label = new St.Label(
            {
                x_align: Clutter.ActorAlign.END,
                y_align: Clutter.ActorAlign.CENTER,
                style_class: "custom-cal-event-countdown"
            }
        );
        top_row.add(this.countdown_label, { expand: false, x_fill: false });
        this.actor.add_actor(top_row);

        let event_summary = new St.Label(
            {
                text: this.event.summary,
                y_expand: true,
                style_class: "custom-cal-event-summary"
            }
        );
        event_summary.get_clutter_text().line_wrap = true;
        event_summary.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
        this.actor.add_actor(event_summary);

        this.update_variations();
    }

    setClickable(clickable) {
        this._clickable = !!clickable;
    }

    refreshCalendarName(backend) {
        if (backend) {
            this._backend = backend;
        }
        let nextName = _resolveCalendarName(this.event, this._backend);
        if (nextName === this._calendarName && (nextName === "" || this.calendar_name_label !== null)) {
            return;
        }
        this._calendarName = nextName;
        if (nextName) {
            if (!this.calendar_name_label) {
                this.calendar_name_label = new St.Label(
                    {
                        x_align: Clutter.ActorAlign.START,
                        y_align: Clutter.ActorAlign.CENTER,
                        text: "· " + nextName,
                        style_class: "custom-cal-event-calendar-name"
                    }
                );
                this.calendar_name_label.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
                this._left_meta.add(this.calendar_name_label, { expand: true, x_fill: true });
            } else {
                this.calendar_name_label.set_text("· " + nextName);
                this.calendar_name_label.show();
            }
        } else if (this.calendar_name_label) {
            this.calendar_name_label.hide();
        }
    }

    setThemePalette(palette) {
        this._palette = palette;
        this.update_variations();
    }

    update_variations() {
        let now = GLib.DateTime.new_now_local();
        let time_until_start = this.event.start.difference(now);
        let time_until_finish = this.event.end.difference(now);

        let today = date_only(now);
        let days_until_start = Math.round(this.event.start_date.difference(today) / GLib.TIME_SPAN_DAY);
        let days_until_end = Math.round(this.event.end_date.difference(today) / GLib.TIME_SPAN_DAY);

        this.actor.remove_style_class_name("custom-cal-event-row-past");
        let accentStyle = this._palette ? ("color: " + this._palette.accentReadableText + ";") : "";

        if (time_until_finish < 0) {
            this.actor.add_style_class_name("custom-cal-event-row-past");
            this.event_time.set_style_class_name("custom-cal-event-time");
            this.event_time.set_style("");
            this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            this.countdown_label.set_style("");
            this.countdown_label.set_text("");
        } else if (time_until_start > 0) {
            this.event_time.set_style_class_name("custom-cal-event-time");
            this.event_time.set_style("");
            this.countdown_label.set_style("");

            if (days_until_start <= 0 && !this.event.all_day) {
                let totalMinutes = Math.max(1, Math.ceil(time_until_start / GLib.TIME_SPAN_MINUTE));
                let isImminent = totalMinutes <= 15;
                let text;
                if (totalMinutes <= 1) {
                    text = "In < 1 Min.";
                } else if (totalMinutes < 60) {
                    text = "In " + totalMinutes + " Min.";
                } else {
                    let hrs = Math.floor(totalMinutes / 60);
                    let mins = totalMinutes % 60;
                    if (mins === 0) {
                        text = "In " + hrs + " Std.";
                    } else {
                        text = "In " + hrs + " Std. " + mins + " Min.";
                    }
                }
                this.countdown_label.set_text(text);
                this.countdown_label.set_style_class_name(
                    isImminent
                        ? "custom-cal-event-countdown custom-cal-event-countdown-imminent"
                        : "custom-cal-event-countdown"
                );
                this.is_current_or_next = true;
            } else if (days_until_start === 1) {
                this.countdown_label.set_text("Morgen");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            } else if (days_until_start >= 2) {
                this.countdown_label.set_text("In " + days_until_start + " Tagen");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            } else {
                this.countdown_label.set_text("");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown");
            }
        } else {
            this.event_time.set_style_class_name("custom-cal-event-time-present");
            this.event_time.set_style(accentStyle);

            if (this.event.multi_day) {
                if (days_until_end <= 0) {
                    this.countdown_label.set_text("Endet heute");
                } else if (days_until_end === 1) {
                    this.countdown_label.set_text("Noch 1 Tag");
                } else {
                    this.countdown_label.set_text("Noch " + days_until_end + " Tage");
                }
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            } else if (this.event.all_day) {
                this.countdown_label.set_text("Heute");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            } else {
                this.countdown_label.set_text("Läuft gerade");
                this.countdown_label.set_style_class_name("custom-cal-event-countdown custom-cal-event-countdown-current");
                this.countdown_label.set_style(accentStyle);
            }

            this.is_current_or_next = !this.event.all_day;
        }

        // Exact 1:1 preview time formatting (mirrors src/data/defaultEvents.ts)
        let time_format = this.use_24h ? "%H:%M" : "%-l:%M %p";
        let final_str = "";

        if (this.event.all_day) {
            if (this.event.multi_day) {
                final_str = "Ganztägig · " +
                    _formatShortMonthDay(this.event.start_date) +
                    " – " +
                    _formatShortMonthDay(this.event.end_date);
            } else {
                final_str = "Ganztägig";
            }
        } else if (this.event.multi_day) {
            if (this.event.starts_on_day(this.selected_date)) {
                final_str = this.event.start.format(time_format) + " →";
            } else if (this.event.ends_on_day(this.selected_date)) {
                final_str = "→ " + this.event.end.format(time_format);
            } else {
                final_str = "Ganztägig (Fortlaufend)";
            }
        } else {
            final_str = this.event.start.format(time_format) + " – " + this.event.end.format(time_format);
        }

        this.event_time.set_text(final_str);
    }
}
Signals.addSignalMethods(EventRow.prototype);
