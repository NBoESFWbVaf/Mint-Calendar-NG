// Mein Kalender-Applet (calendar-custom@meinapplet.org) — Version 1.6.9
// 1:1 angepasstes Cinnamon-Kalender-Applet mit GTK3-Systemfarben, integriertem Wetter & verzögerungsfreiem Öffnen

const Applet = imports.ui.applet;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const GObject = imports.gi.GObject;
const Lang = imports.lang;
const Clutter = imports.gi.Clutter;
const Pango = imports.gi.Pango;
const St = imports.gi.St;
const Util = imports.misc.util;
const PopupMenu = imports.ui.popupMenu;
const Settings = imports.ui.settings;
const CinnamonDesktop = imports.gi.CinnamonDesktop;
const Main = imports.ui.main;
const Mainloop = imports.mainloop;

let LoginManager = null;
try {
    LoginManager = imports.misc.loginManager;
} catch (e) {
    LoginManager = null;
}

const Me = (imports.ui.extension && typeof imports.ui.extension.getCurrentExtension === 'function')
    ? imports.ui.extension.getCurrentExtension()
    : null;
const Calendar = Me ? Me.imports.calendar : imports.ui.appletManager.applets["calendar-custom@meinapplet.org"].calendar;
const EventView = Me ? Me.imports.eventView : imports.ui.appletManager.applets["calendar-custom@meinapplet.org"].eventView;
const Weather = Me ? Me.imports.weather : imports.ui.appletManager.applets["calendar-custom@meinapplet.org"].weather;

const DAY_FORMAT = CinnamonDesktop.WallClock.lctime_format("cinnamon", "%A");
const DATE_FORMAT_SHORT = CinnamonDesktop.WallClock.lctime_format("cinnamon", _("%B %-e, %Y"));
const DATE_FORMAT_FULL = CinnamonDesktop.WallClock.lctime_format("cinnamon", _("%A, %B %-e, %Y"));

// Official Linux Mint Mint-Y / Mint-L accent colors as fallback if a GTK3/Cinnamon theme has no explicit color
const MINT_ACCENTS = {
    aqua:   [31, 158, 222],
    blue:   [12, 117, 222],
    brown:  [170, 135, 106],
    grey:   [112, 115, 122],
    gray:   [112, 115, 122],
    orange: [255, 113, 57],
    pink:   [229, 73, 128],
    purple: [140, 93, 217],
    red:    [232, 33, 39],
    sand:   [197, 160, 124],
    teal:   [25, 156, 168],
    yaru:   [233, 84, 32],
    green:  [53, 168, 84]
};

function _tryLoadSchema(schemaId) {
    try {
        let source = Gio.SettingsSchemaSource.get_default();
        if (source && source.lookup(schemaId, true)) {
            return new Gio.Settings({ schema_id: schemaId });
        }
    } catch (e) {}
    return null;
}

function _decodeBytes(bytes) {
    try {
        if (typeof TextDecoder !== "undefined") {
            return new TextDecoder("utf-8").decode(bytes);
        }
    } catch (e) {}
    try {
        return imports.byteArray.toString(bytes);
    } catch (e) {}
    return String(bytes);
}

function _readTextFile(path) {
    try {
        if (!path || !GLib.file_test(path, GLib.FileTest.IS_REGULAR)) {
            return null;
        }
        let [ok, bytes] = GLib.file_get_contents(path);
        if (ok && bytes) {
            return _decodeBytes(bytes);
        }
    } catch (e) {}
    return null;
}

function _rgbCss(r, g, b) {
    return "rgb(" + Math.round(r) + ", " + Math.round(g) + ", " + Math.round(b) + ")";
}

function _rgbaCss(r, g, b, a) {
    return "rgba(" + Math.round(r) + ", " + Math.round(g) + ", " + Math.round(b) + ", " + a + ")";
}

function _luminance(r, g, b) {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function _parseCssColor(raw, defs, depth) {
    if (!raw || (depth || 0) > 6) return null;
    let val = raw.trim();

    // Resolve @variable references
    if (val.charAt(0) === "@") {
        let ref = val.slice(1).trim();
        if (defs && defs[ref]) {
            return _parseCssColor(defs[ref], defs, (depth || 0) + 1);
        }
        return null;
    }

    // Unwrap GTK3 color helpers like shade(@foo, 0.9) or alpha(@foo, 0.8)
    let fnMatch = /^(?:shade|alpha|lighter|darker)\(\s*([^,)]+)/i.exec(val);
    if (fnMatch) {
        return _parseCssColor(fnMatch[1], defs, (depth || 0) + 1);
    }

    // Hex #rrggbb or #rgb
    let hex6 = /^#([0-9a-fA-F]{6})/.exec(val);
    if (hex6) {
        let h = hex6[1];
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    let hex3 = /^#([0-9a-fA-F]{3})(?:\b|$)/.exec(val);
    if (hex3) {
        let h = hex3[1];
        return [
            parseInt(h[0] + h[0], 16),
            parseInt(h[1] + h[1], 16),
            parseInt(h[2] + h[2], 16)
        ];
    }

    // rgb(r, g, b) or rgba(r, g, b, a)
    let rgbMatch = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/i.exec(val);
    if (rgbMatch) {
        return [
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[1])))),
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[2])))),
            Math.max(0, Math.min(255, Math.round(parseFloat(rgbMatch[3]))))
        ];
    }

    return null;
}

function _extractGtk3Defines(cssText, defs) {
    if (!cssText) return;
    let regex = /@define-color\s+([a-zA-Z0-9_-]+)\s+([^;]+);/g;
    let m;
    while ((m = regex.exec(cssText)) !== null) {
        defs[m[1]] = m[2].trim();
    }
}

function _readGtk3PreferDarkSetting() {
    let settingsPath = GLib.build_filenamev([GLib.get_user_config_dir(), "gtk-3.0", "settings.ini"]);
    let content = _readTextFile(settingsPath);
    if (!content) return null;
    let match = /^\s*gtk-application-prefer-dark-theme\s*=\s*(1|true|yes|0|false|no)\s*$/im.exec(content);
    if (!match) return null;
    let v = match[1].toLowerCase();
    return (v === "1" || v === "true" || v === "yes");
}

function _loadGtk3ThemeColors(themeName) {
    let result = {
        themeName: themeName || "",
        preferDark: _readGtk3PreferDarkSetting(),
        bgRgb: null,
        fgRgb: null,
        borderRgb: null,
        accentRgb: null,
        accentFgRgb: null
    };

    let defs = {};
    let home = GLib.get_home_dir();
    let userData = GLib.get_user_data_dir();
    let searchDirs = [];

    if (themeName) {
        searchDirs.push(GLib.build_filenamev([home, ".themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev([userData, "themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev(["/usr/share/themes", themeName, "gtk-3.0"]));
        searchDirs.push(GLib.build_filenamev(["/usr/local/share/themes", themeName, "gtk-3.0"]));
    }

    for (let dir of searchDirs) {
        let mainCssPath = GLib.build_filenamev([dir, "gtk.css"]);
        let css = _readTextFile(mainCssPath);
        if (!css) continue;

        // Follow local relative @import statements (1 level deep, skip resource:// URIs)
        let importRegex = /@import\s+(?:url\()?["']([^"')]+)["']\)?\s*;/g;
        let imp;
        while ((imp = importRegex.exec(css)) !== null) {
            let target = imp[1];
            if (target.indexOf("://") !== -1) continue;
            let importedPath = GLib.build_filenamev([dir, target]);
            let importedCss = _readTextFile(importedPath);
            if (importedCss) {
                _extractGtk3Defines(importedCss, defs);
            }
        }

        _extractGtk3Defines(css, defs);

        // If user set gtk-application-prefer-dark-theme=1 on a dual theme, merge gtk-dark.css
        if (result.preferDark === true) {
            let darkCss = _readTextFile(GLib.build_filenamev([dir, "gtk-dark.css"]));
            if (darkCss) {
                _extractGtk3Defines(darkCss, defs);
            }
        }
        break;
    }

    // Apply user's custom ~/.config/gtk-3.0/gtk.css overrides on top
    let userOverrideCss = _readTextFile(GLib.build_filenamev([GLib.get_user_config_dir(), "gtk-3.0", "gtk.css"]));
    if (userOverrideCss) {
        _extractGtk3Defines(userOverrideCss, defs);
    }

    const pickColor = (keys) => {
        for (let k of keys) {
            if (defs[k]) {
                let rgb = _parseCssColor(defs[k], defs, 0);
                if (rgb) return rgb;
            }
        }
        return null;
    };

    result.bgRgb = pickColor(["theme_bg_color", "bg_color", "theme_base_color", "window_bg_color"]);
    result.fgRgb = pickColor(["theme_fg_color", "fg_color", "theme_text_color", "window_fg_color"]);
    result.borderRgb = pickColor(["borders", "unfocused_borders", "border_color"]);
    result.accentRgb = pickColor([
        "theme_selected_bg_color",
        "selected_bg_color",
        "theme_accent_color",
        "accent_bg_color",
        "accent_color"
    ]);
    result.accentFgRgb = pickColor([
        "theme_selected_fg_color",
        "selected_fg_color",
        "accent_fg_color"
    ]);

    return result;
}

const LatchedWidthBin = GObject.registerClass(
{ GTypeName: 'LatchedWidthBin_calendar_custom_meinapplet_org' },
class LatchedWidthBin extends St.Bin {
    _init(params) {
        super._init(params);
        this._latchedWidth = 0;
    }

    resetLatch() {
        this._latchedWidth = 0;
        this.updateLatch();
    }

    updateLatch() {
        let label = this.get_child();
        if (!label)
            return;

        let [, natWidth] = label.get_preferred_width(-1);
        if (natWidth <= 0)
            return;

        let avgChar = natWidth / Math.max(1, label.get_text().length);

        if (natWidth > this._latchedWidth ||
            natWidth < this._latchedWidth - 2 * avgChar) {
            this._latchedWidth = natWidth;
            this.queue_relayout();
        }
    }

    vfunc_get_preferred_width(forHeight) {
        let [min, nat] = super.vfunc_get_preferred_width(forHeight);
        return [Math.max(min, this._latchedWidth), Math.max(nat, this._latchedWidth)];
    }
});

class CinnamonCalendarApplet extends Applet.Applet {
    constructor(orientation, panel_height, instance_id) {
        super(orientation, panel_height, instance_id);

        this.setAllowedLayout(Applet.AllowedLayout.BOTH);

        try {
            this.menuManager = new PopupMenu.PopupMenuManager(this);
            this.orientation = orientation;
            this._themeSignalHandles = [];
            this._themeIdleId = 0;

            // Theme & palette caches (prevents redundant St restyling & lag on every popup open)
            this._gtk3Cache = null;
            this._appliedMenuClass = null;
            this._appliedOuterClass = null;
            this._appliedRootClass = null;
            this._appliedMainClass = null;
            this._appliedPaletteKey = null;
            this._appliedSurfaceStyle = null;
            this._initialStageProbeDone = false;

            // Kombiniertes Panel-Layout: Wetter (links/rechts vom Datum) + Uhr/Datum
            this._weatherPanelBox = new St.BoxLayout({
                style_class: 'custom-cal-panel-weather',
                vertical: false,
                visible: false
            });
            this._weatherPanelIcon = new St.Icon({
                icon_name: 'weather-few-clouds-symbolic',
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 18,
                y_align: Clutter.ActorAlign.CENTER
            });
            this._weatherPanelLabel = new St.Label({
                reactive: true,
                track_hover: true,
                style_class: 'applet-label',
                y_align: Clutter.ActorAlign.CENTER,
                text: ''
            });
            this._weatherPanelLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
            this._weatherPanelBox.add_actor(this._weatherPanelIcon);
            this._weatherPanelBox.add_actor(this._weatherPanelLabel);

            this._weatherPanelSep = new St.Label({
                style_class: 'applet-label custom-cal-panel-sep',
                text: '|',
                y_align: Clutter.ActorAlign.CENTER,
                visible: false
            });

            this._clockLabel = new St.Label({
                reactive: true,
                track_hover: true,
                style_class: 'applet-label'
            });
            this._clockLabel.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;

            this._labelBin = new LatchedWidthBin();
            this._labelBin.set_child(this._clockLabel);

            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.set_label_actor(this._clockLabel);

            this._initContextMenu();

            this.settings = new Settings.AppletSettings(this, "calendar-custom@meinapplet.org", this.instance_id);
            // Primary: GTK3 (org.cinnamon.desktop.interface -> gtk-theme) & Cinnamon Desktop Theme
            this.desktop_settings = new Gio.Settings({ schema_id: "org.cinnamon.desktop.interface" });
            this._cinnamon_theme_settings = _tryLoadSchema("org.cinnamon.theme");
            // Compatibility fallback ONLY (GTK4 / XDG portal)
            this._portal_settings = _tryLoadSchema("org.x.apps.portal");
            this._gnome_interface_settings = _tryLoadSchema("org.gnome.desktop.interface");

            this.clock = new CinnamonDesktop.WallClock();
            this.clock_notify_id = 0;
            this.theme_set_id = 0;
            this.panel_edit_mode_id = 0;

            // EventsManager
            this.events_manager = new EventView.EventsManager(this.settings, this.desktop_settings);
            this.events_manager.connect("events-manager-ready", this._events_manager_ready.bind(this));
            this.events_manager.connect("has-calendars-changed", this._has_calendars_changed.bind(this));

            // WeatherManager & WeatherView (Variante A Banner / Variante B 3. Spalte / Variante C Terminliste)
            this._weatherManager = new Weather.WeatherManager({
                enabled: true,
                provider: "brightsky",
                autoLocation: true,
                location: "Hennickendorf",
                tempUnit: "celsius",
                windUnit: "kmh",
                refreshMinutes: 20
            });
            this._weatherView = new Weather.WeatherView(this._weatherManager);
            this._weatherManager.connect("weather-updated", Lang.bind(this, this._onWeatherUpdated));
            this._weatherManager.connect("loading-changed", Lang.bind(this, (mgr, loading) => {
                if (this._weatherView) {
                    this._weatherView.render(mgr.getSnapshot(), loading);
                }
            }));
            this._weatherView.connect("select-date", Lang.bind(this, (view, dateKey) => {
                let parts = String(dateKey || "").split("-");
                if (parts.length === 3 && this._calendar) {
                    let y = parseInt(parts[0], 10);
                    let m = parseInt(parts[1], 10);
                    let d = parseInt(parts[2], 10);
                    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) {
                        this._calendar.setDate(new Date(y, m - 1, d), false);
                    }
                }
            }));

            this._outerBox = new St.BoxLayout({
                style_class: 'custom-cal-outer-box',
                vertical: false
            });
            this.menu.addActor(this._outerBox);

            this._rootBox = new St.BoxLayout({
                style_class: 'custom-cal-root-box',
                vertical: true
            });
            this._outerBox.add_actor(this._rootBox);

            this._radarDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider',
                y_expand: true,
                visible: false
            });
            this._radarExpanded = false;
            this._radarView = new Weather.WeatherRadarView();
            this._radarView.connect("toggle-requested", Lang.bind(this, (view, wantExpanded) => {
                this._setRadarExpanded(wantExpanded);
            }));
            this._outerBox.add_actor(this._radarDivider);
            this._outerBox.add_actor(this._radarView.actor);

            this._weatherDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider-horizontal',
                x_expand: true,
                visible: false
            });

            this._mainBox = new St.BoxLayout({
                style_class: 'custom-cal-main-box',
                vertical: false
            });
            this._rootBox.add_actor(this._weatherView.actor);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._mainBox);

            // Hidden 0x0 Cinnamon theme probe as fallback if GTK3 CSS doesn't declare an accent color
            this._accentProbe = new St.Button({
                style_class: 'calendar-day-base calendar-day calendar-today',
                reactive: false,
                width: 0,
                height: 0,
                opacity: 0
            });
            this._mainBox.add_actor(this._accentProbe);

            // Linke Spalte: EventList + eingeklappte Terminleisten-Schaltfläche (wenn Wetterradar offen)
            this.event_list = this.events_manager.get_event_list();
            this.event_list.connect("launched-calendar", Lang.bind(this, () => {
                if (this.menu && this.menu.isOpen) {
                    this.menu.close(true);
                }
            }));
            this.event_list.connect("start-pass-events", Lang.bind(this.menu, () => {
                this.menu.passEvents = true;
            }));
            this.event_list.connect("stop-pass-events", Lang.bind(this.menu, () => {
                this.menu.passEvents = false;
            }));
            this._mainBox.add_actor(this.event_list.actor);

            this._eventsCollapsedRail = this._buildEventsCollapsedRail();
            this._mainBox.add_actor(this._eventsCollapsedRail);

            // Echte 1px Trennlinie zwischen linker Terminliste und rechtem Monatskalender
            this._paneDivider = new St.Bin({
                style_class: 'custom-cal-pane-divider',
                y_expand: true,
                visible: false
            });
            this._mainBox.add_actor(this._paneDivider);

            // Rechte Spalte: Heute-Header + Monatskalender
            this._calBox = new St.BoxLayout({
                style_class: 'custom-cal-grid-pane',
                vertical: true
            });

            this.go_home_button = new St.BoxLayout({
                style_class: "custom-cal-home-button",
                x_expand: true,
                reactive: true,
                vertical: false
            });
            this.go_home_button.connect("enter-event", Lang.bind(this, (actor) => {
                if (this.go_home_button.reactive) {
                    actor.add_style_pseudo_class("hover");
                }
            }));
            this.go_home_button.connect("leave-event", Lang.bind(this, (actor) => {
                actor.remove_style_pseudo_class("hover");
            }));
            this.go_home_button.connect("button-press-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() == Clutter.BUTTON_PRIMARY) {
                    return Clutter.EVENT_STOP;
                }
            }));
            this.go_home_button.connect("button-release-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() == Clutter.BUTTON_PRIMARY && this.go_home_button.reactive) {
                    actor.remove_style_pseudo_class("hover");
                    this._resetCalendar();
                    return Clutter.EVENT_STOP;
                }
            }));

            let todayTextCol = new St.BoxLayout({
                vertical: true,
                x_expand: true
            });

            this._day = new St.Label({
                style_class: "custom-cal-today-weekday"
            });
            todayTextCol.add_actor(this._day);

            this._date = new St.Label({
                style_class: "custom-cal-today-date"
            });
            todayTextCol.add_actor(this._date);

            this._jumpTodayLabel = new St.Label({
                style_class: "custom-cal-jump-today",
                text: "Zu heute wechseln",
                y_align: Clutter.ActorAlign.CENTER,
                visible: false
            });

            this.go_home_button.add_actor(todayTextCol);
            this.go_home_button.add_actor(this._jumpTodayLabel);
            this._calBox.add_actor(this.go_home_button);

            this._calendar = new Calendar.Calendar(this.settings, this.events_manager);
            this._calendar.connect("selected-date-changed", Lang.bind(this, this._updateClockAndDate));
            this._calBox.add_actor(this._calendar.actor);
            this._mainBox.add_actor(this._calBox);

            this._panelAdded = false;
            this._isStackedLayout = false;

            this._safeBindSetting("theme-mode", "theme_mode", this._onThemeConfigChanged, "auto");
            this._safeBindSetting("keep-open", "keep_open", this._applyKeepOpenMode, true);
            this._safeBindSetting("layout-preset", "layout_preset", this._applyLayoutPreset, "calendar-left");
            this._safeBindSetting("events-column-width", "events_column_width", this._applyColumnWidths, 500);
            this._safeBindSetting("calendar-column-width", "calendar_column_width", this._applyColumnWidths, 400);
            this._safeBindSetting("weather-enabled", "weather_enabled", this._onWeatherConfigChanged, true);
            this._safeBindSetting("weather-provider", "weather_provider", this._onWeatherConfigChanged, "brightsky");
            this._safeBindSetting("weather-auto-location", "weather_auto_location", this._onWeatherConfigChanged, true);
            this._safeBindSetting("weather-location", "weather_location", this._onWeatherConfigChanged, "Hennickendorf");
            this._safeBindSetting("weather-show-in-panel", "weather_show_in_panel", this._onWeatherDisplayChanged, true);
            this._safeBindSetting("weather-panel-position", "weather_panel_position", this._onWeatherDisplayChanged, "left");
            this._safeBindSetting("weather-show-condition-in-panel", "weather_show_condition_in_panel", this._onWeatherDisplayChanged, true);
            this._safeBindSetting("weather-popup-mode", "weather_popup_mode", this._onWeatherDisplayChanged, "column-right");
            this._safeBindSetting("weather-column-width", "weather_column_width", this._applyColumnWidths, 400);
            this._safeBindSetting("weather-show-daily-in-events", "weather_show_daily_in_events", this._onWeatherDisplayChanged, true);
            this._safeBindSetting("weather-temp-unit", "weather_temp_unit", this._onWeatherConfigChanged, "celsius");
            this._safeBindSetting("weather-wind-unit", "weather_wind_unit", this._onWeatherConfigChanged, "kmh");
            this._safeBindSetting("weather-refresh-interval", "weather_refresh_interval", this._onWeatherConfigChanged, 20);
            this.settings.bind("show-events", "show_events", this._onSettingsChanged);
            this.settings.bind("use-custom-format", "use_custom_format", this._onSettingsChanged);
            this.settings.bind("custom-format", "custom_format", this._onSettingsChanged);
            this.settings.bind("custom-tooltip-format", "custom_tooltip_format", this._onSettingsChanged);
            this.settings.bind("keyOpen", "keyOpen", this._setKeybinding);
            this._setKeybinding();

            this._applyPanelWeatherLayout();
            this._applyWeatherPopupLayout();
            this._applyLayoutPreset();

            this.desktop_settings.connect("changed::clock-use-24h", Lang.bind(this, function () {
                this._onSettingsChanged();
            }));
            this.desktop_settings.connect("changed::clock-show-seconds", Lang.bind(this, function () {
                this._onSettingsChanged();
            }));

            this._connectThemeWatchers();
            this._applyThemeMode();

            this._loginManager = LoginManager ? LoginManager.getLoginManager() : null;
            if (this._loginManager) {
                this._loginManager.connect('prepare-for-sleep', (aboutToSuspend) => {
                    if (!aboutToSuspend)
                        this._updateClockAndDate();
                });
            }

            this._is_entered = false;
            this.actor.connect('enter-event', Lang.bind(this, function () {
                this._is_entered = true;
                this._updateFormatString();
            }));
            this.actor.connect('leave-event', Lang.bind(this, function () {
                this._is_entered = false;
                this._updateFormatString();
            }));
        }
        catch (e) {
            global.logError(e);
        }
    }

    _safeBindSetting(key, prop, callback, fallbackValue) {
        this[prop] = fallbackValue;
        try {
            this.settings.bind(key, prop, callback);
        } catch (e) {
            global.logWarning("calendar-custom@meinapplet.org: optional setting '" + key + "' fallback used: " + e);
        }
    }

    _connectThemeWatchers() {
        const bindWatcher = (gsettings, signal) => {
            if (!gsettings) return;
            try {
                let id = gsettings.connect(signal, () => this._onThemeConfigChanged());
                this._themeSignalHandles.push([gsettings, id]);
            } catch (e) {}
        };

        // Primary: GTK3 theme & Cinnamon desktop theme
        bindWatcher(this.desktop_settings, "changed::gtk-theme");
        bindWatcher(this._cinnamon_theme_settings, "changed::name");
        // Compatibility fallback only (GTK4)
        bindWatcher(this._portal_settings, "changed::color-scheme");
        bindWatcher(this._gnome_interface_settings, "changed::color-scheme");
    }

    _onThemeConfigChanged() {
        this._gtk3Cache = null;
        this._initialStageProbeDone = false;
        this._applyThemeMode();
    }

    _getGtk3ThemeName() {
        try {
            return this.desktop_settings.get_string("gtk-theme") || "";
        } catch (e) {
            return "";
        }
    }

    _getCinnamonThemeName() {
        try {
            if (this._cinnamon_theme_settings &&
                this._cinnamon_theme_settings.settings_schema &&
                this._cinnamon_theme_settings.settings_schema.has_key("name")) {
                return this._cinnamon_theme_settings.get_string("name") || "";
            }
        } catch (e) {}
        return "";
    }

    _getGtk3Colors() {
        let gtk3Name = this._getGtk3ThemeName();
        if (!this._gtk3Cache || this._gtk3Cache.themeName !== gtk3Name) {
            this._gtk3Cache = _loadGtk3ThemeColors(gtk3Name);
        }
        return this._gtk3Cache;
    }

    _detectSystemDarkTheme() {
        // 1. Real Cinnamon popup surface luminance (guarantees text always contrasts with the actual popup background)
        let surfaceCandidates = [];
        try {
            if (this.menu && this.menu._boxPointer && this.menu._boxPointer.bin) {
                surfaceCandidates.push(this.menu._boxPointer.bin);
            }
            if (this.menu && this.menu.box) {
                surfaceCandidates.push(this.menu.box);
            }
            if (this.menu && this.menu.actor) {
                surfaceCandidates.push(this.menu.actor);
            }
        } catch (e) {}

        for (let actor of surfaceCandidates) {
            try {
                if (actor && actor.get_stage()) {
                    let bg = actor.get_theme_node().get_background_color();
                    if (bg && bg.alpha > 80) {
                        return _luminance(bg.red, bg.green, bg.blue) < 0.45;
                    }
                }
            } catch (e) {}
        }

        // 2. Primary: GTK3 theme (gtk-3.0/gtk.css background luminance, gtk-theme name, gtk-3.0/settings.ini)
        let gtk3 = this._getGtk3Colors();
        if (gtk3.bgRgb) {
            return _luminance(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) < 0.45;
        }
        if (/dark/i.test(gtk3.themeName)) {
            return true;
        }
        if (gtk3.preferDark === true) {
            return true;
        }

        // 3. Cinnamon Desktop theme name (org.cinnamon.theme)
        let cinnamonName = this._getCinnamonThemeName();
        if (cinnamonName) {
            if (/dark/i.test(cinnamonName)) return true;
            if (/light/i.test(cinnamonName)) return false;
        }

        // 4. Last-resort compatibility fallback ONLY (GTK4 / XDG portal color-scheme)
        try {
            if (this._portal_settings &&
                this._portal_settings.settings_schema &&
                this._portal_settings.settings_schema.has_key("color-scheme")) {
                let scheme = this._portal_settings.get_string("color-scheme");
                if (scheme === "prefer-dark") return true;
                if (scheme === "prefer-light") return false;
            }
        } catch (e) {}

        try {
            if (this._gnome_interface_settings &&
                this._gnome_interface_settings.settings_schema &&
                this._gnome_interface_settings.settings_schema.has_key("color-scheme")) {
                let scheme = this._gnome_interface_settings.get_string("color-scheme");
                if (scheme === "prefer-dark") return true;
                if (scheme === "prefer-light") return false;
            }
        } catch (e) {}

        return false;
    }

    _detectSystemAccentRgb() {
        // 1. Primary: Active GTK3 theme (gtk-3.0/gtk.css -> theme_selected_bg_color / selected_bg_color)
        let gtk3 = this._getGtk3Colors();
        if (gtk3.accentRgb) {
            return { rgb: gtk3.accentRgb, fgRgb: gtk3.accentFgRgb };
        }

        // 2. Secondary: Cinnamon theme's native .calendar-today background color
        try {
            if (this._accentProbe && this._accentProbe.get_stage()) {
                let node = this._accentProbe.get_theme_node();
                let bg = node.get_background_color();
                if (bg && bg.alpha > 120) {
                    return { rgb: [bg.red, bg.green, bg.blue], fgRgb: null };
                }
            }
        } catch (e) {}

        // 3. Fallback: Mint-Y / Mint-L accent suffix from GTK3 theme name first, then Cinnamon theme name
        let names = (this._getGtk3ThemeName() + " " + this._getCinnamonThemeName()).toLowerCase();
        for (let key in MINT_ACCENTS) {
            if (names.indexOf(key) !== -1) {
                return { rgb: MINT_ACCENTS[key], fgRgb: null };
            }
        }

        return { rgb: MINT_ACCENTS.green, fgRgb: null };
    }

    _detectSystemButtonRadius() {
        try {
            if (this._accentProbe && this._accentProbe.get_stage()) {
                let r = this._accentProbe.get_theme_node().get_border_radius(0);
                if (typeof r === "number" && !isNaN(r) && r >= 0) {
                    return Math.min(4, Math.round(r)) + "px";
                }
            }
        } catch (e) {}
        return "2px";
    }

    _buildThemePalette(isDark) {
        let detected = this._detectSystemAccentRgb();
        let [r, g, b] = detected.rgb;
        let accentLum = _luminance(r, g, b);
        let accentText = detected.fgRgb
            ? _rgbCss(detected.fgRgb[0], detected.fgRgb[1], detected.fgRgb[2])
            : (accentLum > 0.56 ? "#111315" : "#FFFFFF");

        let textR = isDark ? Math.min(255, Math.round(r + (255 - r) * 0.32)) : Math.max(0, Math.round(r * 0.78));
        let textG = isDark ? Math.min(255, Math.round(g + (255 - g) * 0.32)) : Math.max(0, Math.round(g * 0.78));
        let textB = isDark ? Math.min(255, Math.round(b + (255 - b) * 0.32)) : Math.max(0, Math.round(b * 0.78));

        return {
            isDark: isDark,
            accentSolid: _rgbCss(r, g, b),
            accentSoftBg: _rgbaCss(r, g, b, isDark ? 0.22 : 0.15),
            accentTextOnSolid: accentText,
            accentReadableText: _rgbCss(textR, textG, textB),
            buttonRadius: this._detectSystemButtonRadius()
        };
    }

    _scheduleInitialStageProbe() {
        if (this._initialStageProbeDone || this._themeIdleId > 0) {
            return;
        }
        this._themeIdleId = Mainloop.idle_add(() => {
            this._themeIdleId = 0;
            this._initialStageProbeDone = true;
            this._applyThemeMode();
            return GLib.SOURCE_REMOVE;
        });
    }

    _applyThemeMode() {
        let mode = this.theme_mode || "auto";
        let isDark = mode === "dark" ? true : mode === "light" ? false : this._detectSystemDarkTheme();
        let paletteClass = isDark ? "custom-cal-dark" : "custom-cal-light";

        let menuClass = mode === "auto"
            ? "custom-cal-popup custom-cal-system"
            : ("custom-cal-popup " + paletteClass);
        let outerClass = "custom-cal-outer-box " + paletteClass;
        let rootClass = "custom-cal-root-box " + paletteClass;
        let mainClass = "custom-cal-main-box " + paletteClass + (this._isStackedLayout ? " custom-cal-stacked" : "");

        // Only mutate St style classes when they actually changed (avoids full CSS restyle lag on open)
        if (this._appliedMenuClass !== menuClass) {
            this._appliedMenuClass = menuClass;
            this.menu.setCustomStyleClass(menuClass);
        }
        if (this._outerBox && this._appliedOuterClass !== outerClass) {
            this._appliedOuterClass = outerClass;
            this._outerBox.set_style_class_name(outerClass);
        }
        if (this._rootBox && this._appliedRootClass !== rootClass) {
            this._appliedRootClass = rootClass;
            this._rootBox.set_style_class_name(rootClass);
        }
        if (this._mainBox && this._appliedMainClass !== mainClass) {
            this._appliedMainClass = mainClass;
            this._mainBox.set_style_class_name(mainClass);
        }

        let palette = this._buildThemePalette(isDark);
        let gtk3 = this._getGtk3Colors();

        // Use exact GTK3 theme surface color when matching dark/light polarity (never rounded 12px!)
        let surfaceInlineStyle = "";
        if (mode !== "auto" && gtk3.bgRgb) {
            let gtk3IsDark = _luminance(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) < 0.45;
            if (gtk3IsDark === isDark) {
                surfaceInlineStyle = "background-color: " + _rgbCss(gtk3.bgRgb[0], gtk3.bgRgb[1], gtk3.bgRgb[2]) + ";";
                if (gtk3.borderRgb) {
                    surfaceInlineStyle += " border: 1px solid " + _rgbCss(gtk3.borderRgb[0], gtk3.borderRgb[1], gtk3.borderRgb[2]) + ";";
                }
            }
        }
        if (this.menu && this.menu.actor && this._appliedSurfaceStyle !== surfaceInlineStyle) {
            this._appliedSurfaceStyle = surfaceInlineStyle;
            this.menu.actor.set_style(surfaceInlineStyle);
        }

        let paletteKey = [
            palette.isDark ? "1" : "0",
            palette.accentSolid,
            palette.accentSoftBg,
            palette.accentTextOnSolid,
            palette.accentReadableText,
            palette.buttonRadius
        ].join("|");

        if (this._appliedPaletteKey !== paletteKey) {
            this._appliedPaletteKey = paletteKey;
            if (this._jumpTodayLabel) {
                this._jumpTodayLabel.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._eventsRailChevron) {
                this._eventsRailChevron.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._eventsRailIcon) {
                this._eventsRailIcon.set_style("color: " + palette.accentReadableText + ";");
            }
            if (this._calendar && typeof this._calendar.setThemePalette === "function") {
                this._calendar.setThemePalette(palette);
            }
            if (this.event_list && typeof this.event_list.setThemePalette === "function") {
                this.event_list.setThemePalette(palette);
            }
            if (this._weatherView && typeof this._weatherView.setThemePalette === "function") {
                this._weatherView.setThemePalette(palette);
            }
            if (this._radarView && typeof this._radarView.setThemePalette === "function") {
                this._radarView.setThemePalette(palette);
            }
        }
    }

    _buildEventsCollapsedRail() {
        let rail = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail",
            vertical: true,
            y_expand: true,
            visible: false
        });
        let inner = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail-inner",
            vertical: true,
            x_expand: true,
            y_expand: true,
            reactive: true,
            track_hover: true
        });
        inner.connect("button-press-event", (actor, event) => {
            if (event.get_button() === Clutter.BUTTON_PRIMARY) return Clutter.EVENT_STOP;
            return Clutter.EVENT_PROPAGATE;
        });
        inner.connect("button-release-event", Lang.bind(this, (actor, event) => {
            if (event.get_button() === Clutter.BUTTON_PRIMARY) {
                this._setRadarExpanded(false);
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        }));
        this._eventsRailStack = new St.BoxLayout({
            style_class: "custom-cal-collapsed-rail-stack",
            vertical: true
        });
        this._eventsRailChevron = new St.Label({
            style_class: "custom-cal-collapsed-rail-chevron",
            text: "›"
        });
        this._eventsRailStack.add(this._eventsRailChevron, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        this._eventsRailIcon = new St.Icon({
            icon_name: "x-office-calendar-symbolic",
            icon_type: St.IconType.SYMBOLIC,
            icon_size: 16
        });
        this._eventsRailStack.add(this._eventsRailIcon, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        this._eventsRailLabel = new St.Label({
            style_class: "custom-cal-collapsed-rail-label",
            text: "T\nE\nR\nM\nI\nN\nE"
        });
        this._eventsRailStack.add(this._eventsRailLabel, { x_fill: false, x_align: St.Align.MIDDLE, y_align: St.Align.MIDDLE });

        inner.add(this._eventsRailStack, {
            expand: true,
            x_fill: false,
            y_fill: false,
            x_align: St.Align.MIDDLE,
            y_align: St.Align.MIDDLE
        });
        rail.add(inner, { expand: true, x_fill: true, y_fill: true });
        return rail;
    }

    _setRadarExpanded(expanded) {
        let next = !!expanded && (this.weather_enabled !== false);
        if (this._radarExpanded === next) return;
        this._radarExpanded = next;
        if (this._radarView) {
            this._radarView.setExpanded(next);
        }
        this._syncEventsPaneVisibility();
    }

    _applyLayoutPreset() {
        if (!this._mainBox || !this.event_list || !this._calBox || !this._paneDivider) return;
        let preset = this.layout_preset || "calendar-left";
        let isVertical = (preset === "events-bottom" || preset === "events-top");

        this._isStackedLayout = isVertical;
        this._mainBox.vertical = isVertical;

        if (isVertical) {
            this._paneDivider.set_style_class_name("custom-cal-pane-divider-horizontal");
            this._paneDivider.x_expand = true;
            this._paneDivider.y_expand = false;
        } else {
            this._paneDivider.set_style_class_name("custom-cal-pane-divider");
            this._paneDivider.x_expand = false;
            this._paneDivider.y_expand = true;
        }

        let actors = [this.event_list.actor, this._eventsCollapsedRail, this._paneDivider, this._calBox];
        for (let actor of actors) {
            if (actor && actor.get_parent() === this._mainBox) {
                this._mainBox.remove_actor(actor);
            }
        }

        if (this._eventsCollapsedRail) {
            this._eventsCollapsedRail.set_style_class_name(
                isVertical ? "custom-cal-collapsed-rail-horizontal" : "custom-cal-collapsed-rail"
            );
            this._eventsCollapsedRail.y_expand = !isVertical;
            this._eventsCollapsedRail.x_expand = isVertical;
            if (this._eventsRailStack) {
                this._eventsRailStack.vertical = !isVertical;
            }
            if (this._eventsRailLabel) {
                this._eventsRailLabel.set_text(
                    isVertical
                        ? "Terminliste"
                        : "T\nE\nR\nM\nI\nN\nE"
                );
            }
        }

        if (preset === "calendar-left" || preset === "events-bottom") {
            this._mainBox.add_actor(this._calBox);
            this._mainBox.add_actor(this._paneDivider);
            this._mainBox.add_actor(this.event_list.actor);
            if (this._eventsCollapsedRail) this._mainBox.add_actor(this._eventsCollapsedRail);
        } else {
            this._mainBox.add_actor(this.event_list.actor);
            if (this._eventsCollapsedRail) this._mainBox.add_actor(this._eventsCollapsedRail);
            this._mainBox.add_actor(this._paneDivider);
            this._mainBox.add_actor(this._calBox);
        }

        this._applyThemeMode();
        this._syncEventsPaneVisibility();
    }

    _onWeatherConfigChanged() {
        if (!this._weatherManager) return;
        this._weatherManager.configure({
            enabled: this.weather_enabled !== false,
            provider: this.weather_provider || "brightsky",
            autoLocation: !!this.weather_auto_location,
            location: this.weather_location || "Hennickendorf",
            tempUnit: this.weather_temp_unit || "celsius",
            windUnit: this.weather_wind_unit || "kmh",
            refreshMinutes: parseInt(this.weather_refresh_interval, 10) || 20
        });
        this._onWeatherDisplayChanged();
    }

    _onWeatherDisplayChanged() {
        this._applyPanelWeatherLayout();
        this._updatePanelWeather();
        this._applyWeatherPopupLayout();
        this._syncEventsPaneVisibility();
        this._syncSelectedDayWeather();
        this._updateClockAndDate();
    }

    _onWeatherUpdated(mgr, snapshot) {
        if (this._weatherView) {
            this._weatherView.render(snapshot, mgr.isLoading());
        }
        if (this._radarView && snapshot) {
            this._radarView.setLocation(snapshot.latitude, snapshot.longitude, snapshot.locationName);
        }
        this._updatePanelWeather();
        this._syncSelectedDayWeather();
        this._updateClockAndDate();
    }

    _applyPanelWeatherLayout() {
        if (!this.actor || !this._weatherPanelBox || !this._weatherPanelSep || !this._labelBin) return;
        let isVertical = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);
        let pos = (this.weather_panel_position === "right") ? "right" : "left";

        this._weatherPanelBox.vertical = isVertical;
        let children = [this._weatherPanelBox, this._weatherPanelSep, this._labelBin];
        for (let child of children) {
            if (child.get_parent() === this.actor) {
                this.actor.remove_actor(child);
            }
        }

        if (pos === "right") {
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
        } else {
            this.actor.add(this._weatherPanelBox, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._weatherPanelSep, { y_align: St.Align.MIDDLE, y_fill: false });
            this.actor.add(this._labelBin, { y_align: St.Align.MIDDLE, y_fill: false });
        }
    }

    _updatePanelWeather() {
        if (!this._weatherPanelBox || !this._weatherPanelSep || !this._weatherManager) return;
        let show = (this.weather_enabled !== false) && (this.weather_show_in_panel !== false);
        let snapshot = this._weatherManager.getSnapshot();
        if (!show || !snapshot || !snapshot.current) {
            this._weatherPanelBox.visible = false;
            this._weatherPanelSep.visible = false;
            return;
        }
        let isVertical = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);
        this._weatherManager.applyIcon(
            this._weatherPanelIcon,
            snapshot.current.iconKey,
            snapshot.current.iconName || "weather-few-clouds-symbolic"
        );
        this._weatherPanelLabel.set_text(
            this._weatherManager.formatPanelText(!!this.weather_show_condition_in_panel, isVertical)
        );
        this._weatherPanelBox.visible = true;
        this._weatherPanelSep.visible = !isVertical;
    }

    _applyWeatherPopupLayout() {
        if (!this._rootBox || !this._weatherView || !this._weatherDivider || !this._mainBox) return;
        let enabled = (this.weather_enabled !== false);
        let mode = this.weather_popup_mode || "column-right";
        let showPane = enabled && mode !== "hidden";

        if (this._radarView && this._radarDivider) {
            if (!enabled) {
                this._radarExpanded = false;
                this._radarView.setExpanded(false);
            }
            this._radarView.actor.visible = enabled;
            this._radarDivider.visible = enabled;
        }

        let actors = [this._weatherView.actor, this._weatherDivider, this._mainBox];
        for (let a of actors) {
            if (a && a.get_parent() === this._rootBox) {
                this._rootBox.remove_actor(a);
            }
        }

        if (!showPane) {
            this._rootBox.vertical = true;
            this._weatherView.actor.visible = false;
            this._weatherDivider.visible = false;
            this._rootBox.add_actor(this._mainBox);
            return;
        }

        let isColumn = (mode === "column-left" || mode === "column-right");
        this._rootBox.vertical = !isColumn;
        this._weatherView.setMode(isColumn ? "column" : "banner");
        this._weatherView.actor.visible = true;
        this._weatherDivider.visible = true;

        if (isColumn) {
            this._weatherDivider.set_style_class_name("custom-cal-pane-divider");
            this._weatherDivider.x_expand = false;
            this._weatherDivider.y_expand = true;
        } else {
            this._weatherDivider.set_style_class_name("custom-cal-pane-divider-horizontal");
            this._weatherDivider.x_expand = true;
            this._weatherDivider.y_expand = false;
        }

        if (mode === "banner-bottom" || mode === "column-right") {
            this._rootBox.add_actor(this._mainBox);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._weatherView.actor);
        } else {
            this._rootBox.add_actor(this._weatherView.actor);
            this._rootBox.add_actor(this._weatherDivider);
            this._rootBox.add_actor(this._mainBox);
        }

        this._weatherView.render(this._weatherManager.getSnapshot(), this._weatherManager.isLoading());
    }

    _syncSelectedDayWeather() {
        if (!this._calendar) return;
        let selDate = this._calendar.getSelectedDate();
        if (!selDate) return;
        let dateKey = selDate.getFullYear() + "-" +
            String(selDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(selDate.getDate()).padStart(2, "0");

        if (this._weatherView && typeof this._weatherView.setSelectedDateKey === "function") {
            this._weatherView.setSelectedDateKey(dateKey);
        }

        if (this.event_list && typeof this.event_list.set_day_weather === "function") {
            if (this.weather_enabled !== false && this.weather_show_daily_in_events !== false && this._weatherManager) {
                let dayW = this._weatherManager.getDailyForDate(selDate);
                this.event_list.set_day_weather(dayW, this._weatherManager);
            } else {
                this.event_list.set_day_weather(null, this._weatherManager);
            }
        }
    }

    _applyColumnWidths() {
        let evWidth = parseInt(this.events_column_width, 10);
        if (!Number.isFinite(evWidth)) evWidth = 500;
        evWidth = Math.max(240, Math.min(650, evWidth));

        let calWidth = parseInt(this.calendar_column_width, 10);
        if (!Number.isFinite(calWidth)) calWidth = 400;
        calWidth = Math.max(280, Math.min(560, calWidth));

        let weatherColWidth = parseInt(this.weather_column_width, 10);
        if (!Number.isFinite(weatherColWidth)) weatherColWidth = 400;
        weatherColWidth = Math.max(240, Math.min(460, weatherColWidth));

        if (this._isStackedLayout) {
            let stackedWidth = Math.max(evWidth, calWidth);
            if (this.event_list && this.event_list.actor) {
                this.event_list.actor.set_width(stackedWidth);
            }
            if (this._eventsCollapsedRail) {
                this._eventsCollapsedRail.set_width(stackedWidth);
            }
            if (this._calBox) {
                this._calBox.set_width(stackedWidth);
            }
            if (this._calendar && typeof this._calendar.setColumnWidth === "function") {
                this._calendar.setColumnWidth(stackedWidth);
            }
        } else {
            if (this.event_list && this.event_list.actor) {
                this.event_list.actor.set_width(evWidth);
            }
            if (this._eventsCollapsedRail) {
                this._eventsCollapsedRail.set_width(36);
            }
            if (this._calBox) {
                this._calBox.set_width(calWidth);
            }
            if (this._calendar && typeof this._calendar.setColumnWidth === "function") {
                this._calendar.setColumnWidth(calWidth);
            }
        }

        if (this._radarView) {
            let radarExpandedW = Math.max(360, Math.min(540, this.events_manager.is_active() ? evWidth : 460));
            this._radarView.setExpandedWidth(radarExpandedW);
        }

        if (this._weatherView && this._weatherView.actor && this._weatherView.actor.visible) {
            let mode = this.weather_popup_mode || "column-right";
            if (mode === "column-left" || mode === "column-right") {
                this._weatherView.actor.set_width(weatherColWidth);
            } else {
                let eventsVisible = this.event_list && this.event_list.actor && this.event_list.actor.visible;
                let eventsRailVisible = this._eventsCollapsedRail && this._eventsCollapsedRail.visible;
                let totalMainWidth = eventsVisible
                    ? (this._isStackedLayout ? Math.max(evWidth, calWidth) : (evWidth + calWidth + 1))
                    : (eventsRailVisible && !this._isStackedLayout ? (calWidth + 36 + 1) : calWidth);
                this._weatherView.actor.set_width(totalMainWidth);
            }
        }
    }

    _attachStickyChrome() {
        if (this._chromeAdded || !this.menu || !this.menu.actor) return;
        try {
            if (typeof Main.layoutManager.addChrome === "function") {
                let parent = this.menu.actor.get_parent();
                if (parent) {
                    parent.remove_actor(this.menu.actor);
                }
                // visibleInFullscreen: true avoids Cinnamon layout.js findMonitorForActor() crashes on wakeup/startup
                Main.layoutManager.addChrome(this.menu.actor, {
                    affectsInputRegion: true,
                    affectsStruts: false,
                    visibleInFullscreen: true
                });
                this._chromeAdded = true;
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            }
        } catch (e) {
            global.logError("calendar-custom@meinapplet.org: attach sticky chrome error: " + e);
            try {
                if (!this.menu.actor.get_parent()) {
                    Main.uiGroup.add_actor(this.menu.actor);
                }
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            } catch (e2) {}
        }
    }

    _detachStickyChrome(reattachToUiGroup) {
        if (!this._chromeAdded || !this.menu || !this.menu.actor) return;
        try {
            if (typeof Main.layoutManager.removeChrome === "function") {
                Main.layoutManager.removeChrome(this.menu.actor);
            }
        } catch (e) {
            global.logError("calendar-custom@meinapplet.org: detach sticky chrome error: " + e);
        }
        this._chromeAdded = false;
        if (reattachToUiGroup) {
            try {
                if (!this.menu.actor.get_parent()) {
                    Main.uiGroup.add_actor(this.menu.actor);
                }
                if (!this.menu.isOpen) {
                    this.menu.actor.hide();
                }
            } catch (e) {}
        }
    }

    _applyKeepOpenMode() {
        if (!this.menu || !this._panelAdded) return;
        let stayOpen = (this.keep_open !== false);

        // Never mutate menuManager or LayoutManager chrome while the popup is open/animating
        if (this.menu.isOpen) {
            try {
                this.menu.close(false);
            } catch (e) {}
        }

        if (stayOpen) {
            if (this._menuInManager) {
                try {
                    this.menuManager.removeMenu(this.menu);
                } catch (e) {}
                this._menuInManager = false;
            }
            this._attachStickyChrome();
        } else {
            this._detachStickyChrome(true);
            if (!this._menuInManager) {
                try {
                    this.menuManager.addMenu(this.menu);
                } catch (e) {}
                this._menuInManager = true;
            }
        }

        if (!this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
    }

    _setKeybinding() {
        Main.keybindingManager.addXletHotKey(this, "calendar-open", this.keyOpen, Lang.bind(this, this._openMenu));
    }

    _clockNotify() {
        this._updateClockAndDate();
    }

    on_applet_clicked() {
        this._openMenu();
    }

    _openMenu() {
        this.menu.toggle();
    }

    _syncEventsPaneVisibility() {
        let active = this.events_manager.is_active();
        let collapsedByRadar = active && this._radarExpanded;
        this.event_list.actor.visible = active && !collapsedByRadar;
        if (this._eventsCollapsedRail) {
            this._eventsCollapsedRail.visible = collapsedByRadar;
        }
        if (this._paneDivider) {
            this._paneDivider.visible = active;
        }
        this._applyColumnWidths();
    }

    _onSettingsChanged() {
        this._updateFormatString();
        this._updateClockAndDate();
        this._labelBin.resetLatch();
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
        this.events_manager.select_date(this._calendar.getSelectedDate(), true);
    }

    on_custom_format_button_pressed() {
        Util.spawnCommandLine("xdg-open https://cinnamon-spices.linuxmint.com/strftime.php");
    }

    _updateFormatString() {
        let in_vertical_panel = (this.orientation == St.Side.LEFT || this.orientation == St.Side.RIGHT);

        if (this.use_custom_format) {
            let custom_format = this.custom_format;
            if (this._is_entered) {
                custom_format += this.custom_tooltip_format;
            }
            if (!this.clock.set_format_string(custom_format)) {
                global.logError("calendar-custom@meinapplet.org: bad time format string - check your string.");
                this.clock.set_format_string("~CLOCK FORMAT ERROR~ %l:%M %p");
            }
        } else if (in_vertical_panel) {
            let use_24h = this.desktop_settings.get_boolean("clock-use-24h");
            let show_seconds = this.desktop_settings.get_boolean("clock-show-seconds");

            if (use_24h) {
                this.clock.set_format_string(show_seconds ? "%H%n%M%n%S" : "%H%n%M");
            } else {
                this.clock.set_format_string(show_seconds ? "%l%n%M%n%S" : "%l%n%M");
            }
        } else {
            this.clock.set_format_string(null);
        }
    }

    _onThemeSet() {
        this._labelBin.resetLatch();
        this._onThemeConfigChanged();
    }

    _onPanelEditModeChanged() {
        this._labelBin.resetLatch();
    }

    on_panel_height_changed() {
        this._labelBin.resetLatch();
    }

    _events_manager_ready() {
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
        this.events_manager.select_date(this._calendar.getSelectedDate(), true);
    }

    _has_calendars_changed() {
        this._syncEventsPaneVisibility();
        this._calendar.refreshEventsState();
    }

    _updateClockAndDate() {
        let label_string = this.clock.get_clock();

        if (!this.use_custom_format) {
            label_string = label_string.capitalize();
        } else if (this._is_entered) {
            label_string = this.clock.get_clock_for_format(this.custom_format);
        }

        if (label_string) {
            this._clockLabel.set_text(label_string);
            this._labelBin.updateLatch();
        }

        if (this._calendar && this.go_home_button && this._jumpTodayLabel) {
            let todaySelected = this._calendar.todaySelected();
            this.go_home_button.reactive = !todaySelected;
            this._jumpTodayLabel.visible = !todaySelected;
            if (todaySelected) {
                this.go_home_button.set_style_class_name("custom-cal-home-button");
            } else {
                this.go_home_button.set_style_class_name("custom-cal-home-button-enabled");
            }
        }

        let dateFormattedTooltip = this.clock.get_clock_for_format(DATE_FORMAT_FULL).capitalize();
        if (this.use_custom_format) {
            dateFormattedTooltip = this.clock.get_clock_for_format(this.custom_tooltip_format);
            if (dateFormattedTooltip === null) {
                global.logError("calendar-custom@meinapplet.org: bad tooltip time format string - check your string.");
                dateFormattedTooltip = this.clock.get_clock_for_format("~CLOCK FORMAT ERROR~ %l:%M %p");
            }
        }

        let dateFormattedShort = this.clock.get_clock_for_format(DATE_FORMAT_SHORT).capitalize();
        let dayFormatted = this.clock.get_clock_for_format(DAY_FORMAT).capitalize();

        this._day.set_text(dayFormatted);
        this._date.set_text(dateFormattedShort);

        let fullTooltip = dateFormattedTooltip;
        if (this.weather_enabled !== false && this._weatherManager) {
            let wLine = this._weatherManager.formatTooltipLine();
            if (wLine) {
                fullTooltip = fullTooltip + "\n" + wLine;
            }
        }
        this.set_applet_tooltip(fullTooltip);

        this._syncSelectedDayWeather();
        this.events_manager.select_date(this._calendar.getSelectedDate(), false);
    }

    on_applet_added_to_panel() {
        this._panelAdded = true;
        this._applyKeepOpenMode();

        if (this.menu && !this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
        this._applyThemeMode();
        this._onSettingsChanged();
        this._onWeatherConfigChanged();
        if (this._weatherManager) {
            this._weatherManager.start();
        }

        if (this.clock_notify_id == 0) {
            this.clock_notify_id = this.clock.connect("notify::clock", () => this._clockNotify());
        }
        if (this.theme_set_id == 0) {
            this.theme_set_id = Main.themeManager.connect("theme-set", () => this._onThemeSet());
        }
        if (this.panel_edit_mode_id == 0) {
            this.panel_edit_mode_id = global.settings.connect("changed::panel-edit-mode", () => this._onPanelEditModeChanged());
        }

        this.events_manager.start_events();
        this._resetCalendar();

        if (this.menu && !this.menu.isOpen && this.menu.actor) {
            this.menu.actor.hide();
        }
    }

    on_applet_removed_from_panel() {
        this._panelAdded = false;
        Main.keybindingManager.removeXletHotKey(this, "calendar-open");
        if (this._weatherManager && typeof this._weatherManager.destroy === "function") {
            this._weatherManager.destroy();
        }
        if (this._radarView && typeof this._radarView.destroy === "function") {
            this._radarView.destroy();
        }
        if (this._menuVisibleGuardId > 0 && this.menu && this.menu.actor) {
            try {
                this.menu.actor.disconnect(this._menuVisibleGuardId);
            } catch (e) {}
            this._menuVisibleGuardId = 0;
        }
        if (this.menu && this.menu.isOpen) {
            try {
                this.menu.close(false);
            } catch (e) {}
        }
        if (this._menuInManager && this.menuManager && this.menu) {
            try {
                this.menuManager.removeMenu(this.menu);
            } catch (e) {}
            this._menuInManager = false;
        }
        this._detachStickyChrome(false);
        if (this.clock_notify_id > 0) {
            this.clock.disconnect(this.clock_notify_id);
            this.clock_notify_id = 0;
        }
        if (this.theme_set_id > 0) {
            Main.themeManager.disconnect(this.theme_set_id);
            this.theme_set_id = 0;
        }
        if (this.panel_edit_mode_id > 0) {
            global.settings.disconnect(this.panel_edit_mode_id);
            this.panel_edit_mode_id = 0;
        }
        if (this._themeIdleId > 0) {
            Mainloop.source_remove(this._themeIdleId);
            this._themeIdleId = 0;
        }
        if (this._calendar && typeof this._calendar.destroy === "function") {
            this._calendar.destroy();
        }
        for (let [obj, id] of this._themeSignalHandles) {
            try {
                obj.disconnect(id);
            } catch (e) {}
        }
        this._themeSignalHandles = [];
    }

    _initContextMenu() {
        this._menuInManager = false;
        this._chromeAdded = false;
        this._menuVisibleGuardId = 0;
        this.menu = new Applet.AppletPopupMenu(this, this.orientation);
        if (this.menu.actor) {
            this.menu.actor.hide();
            // Prevents Cinnamon LayoutManager._updateVisibility() from showing the closed popup on startup/login/wakeup
            this._menuVisibleGuardId = this.menu.actor.connect('notify::visible', () => {
                if (this.menu && !this.menu.isOpen && this.menu.actor && this.menu.actor.visible) {
                    this.menu.actor.hide();
                }
            });
        }

        this.menu.connect('open-state-changed', Lang.bind(this, function (menu, isOpen) {
            if (isOpen) {
                try {
                    this.menu.actor.raise_top();
                } catch (e) {}
                // Only probe mapped Cinnamon actors ONCE after startup/theme-change (zero open lag!)
                if (!this._initialStageProbeDone) {
                    this._scheduleInitialStageProbe();
                }
                // Only reset & redraw when not already on today (instant open when today is active)
                if (this._calendar) {
                    if (!this._calendar.todaySelected()) {
                        this._resetCalendar();
                    } else {
                        this._syncSelectedDayWeather();
                        this.events_manager.select_date(this._calendar.getSelectedDate(), false);
                    }
                }
            } else {
                if (this._radarView && typeof this._radarView.pause === "function") {
                    this._radarView.pause();
                }
            }
        }));
    }

    _resetCalendar() {
        if (this._calendar) {
            this._calendar.setDate(new Date(), false);
        }
    }

    on_orientation_changed(orientation) {
        this.orientation = orientation;
        this.menu.setOrientation(orientation);
        this._applyPanelWeatherLayout();
        this._updatePanelWeather();
        this._onSettingsChanged();
    }
}

function main(metadata, orientation, panel_height, instance_id) {
    return new CinnamonCalendarApplet(orientation, panel_height, instance_id);
}
