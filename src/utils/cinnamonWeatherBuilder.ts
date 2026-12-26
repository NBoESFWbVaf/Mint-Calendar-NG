import { AppletSettings } from '../types/calendar';

/**
* Generates standalone Cinnamon `weather.js` module (inspired by weather@mockturtl):
* - Dual Soup 3 / Soup 2.4 async HTTP client with curl fallback (zero UI blocking, Mint 21–27 compatible)
* - Free, zero-API-key providers: Open-Meteo (DWD ICON model, 14-day + 24h hourly) & DWD / Bright Sky (+ alerts)
* - Bundled custom multi-tone SVG weather icon set (icons/weather-*.svg via Gio.FileIcon) with symbolic fallback
* - WeatherView supporting both Banner mode (Variante A) and Dedicated 3rd Column mode (Variante B)
* - Full 24-hour navigable hourly forecast (‹ / › buttons + mouse wheel scroll)
* - Tabular 5-day forecast with Heute / Morgen / Übermorgen + full weekday names (%A)
* - Selected-day forecast lookup for EventList header (Variante C)
*/
export function buildCustomWeatherJs(settings: AppletSettings): string {
	const isDe = settings.locale !== "en-US";
	const safeUuid = settings.customUuid.trim() || "calendar-custom@meinapplet.org";
	const safeVersion = (settings.customVersion || "1.6.7").trim().replace(/^v/i, "");
	return `// -*- mode: js; js-indent-level: 4; indent-tabs-mode: nil -*-
// Integriertes Wetter-Modul (inspiriert von weather@mockturtl) — Version ${safeVersion}
// Asynchron via LibSoup 3 / LibSoup 2.4 (mit curl-Fallback), Open-Meteo & DWD/Bright Sky (ohne API-Key)
// Eigenes SVG-Iconset (icons/weather-*.svg), 24h-Stundenvorschau & tabellarische 5-Tage-Vorhersage

const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Lang = imports.lang;
const Pango = imports.gi.Pango;
const St = imports.gi.St;
const Signals = imports.signals;
const Mainloop = imports.mainloop;

let Soup = null;
try {
    Soup = imports.gi.Soup;
} catch (e) {
    Soup = null;
}

const IS_DE = ${isDe ? "true" : "false"};
const APPLET_UUID = "${safeUuid}";
const USER_AGENT = "CinnamonCalendarWeatherApplet/${safeVersion}";

const _Me = (imports.ui.extension && typeof imports.ui.extension.getCurrentExtension === "function")
    ? imports.ui.extension.getCurrentExtension()
    : null;
const APPLET_PATH = (_Me && _Me.path)
    ? _Me.path
    : GLib.build_filenamev([GLib.get_home_dir(), ".local", "share", "cinnamon", "applets", APPLET_UUID]);

let _giconCache = {};

function _getCustomWeatherGIcon(iconKey) {
    if (!iconKey) return null;
    if (Object.prototype.hasOwnProperty.call(_giconCache, iconKey)) {
        return _giconCache[iconKey];
    }
    try {
        let svgPath = GLib.build_filenamev([APPLET_PATH, "icons", "weather-" + iconKey + ".svg"]);
        if (GLib.file_test(svgPath, GLib.FileTest.IS_REGULAR)) {
            let gicon = Gio.icon_new_for_string(svgPath);
            _giconCache[iconKey] = gicon;
            return gicon;
        }
    } catch (e) {}
    _giconCache[iconKey] = null;
    return null;
}

function applyWeatherIcon(stIcon, iconKey, fallbackSymbolic) {
    if (!stIcon) return;
    let gicon = _getCustomWeatherGIcon(iconKey);
    if (gicon) {
        try {
            stIcon.set_icon_type(St.IconType.FULLCOLOR);
            stIcon.set_gicon(gicon);
            return;
        } catch (e) {}
    }
    try {
        stIcon.set_gicon(null);
    } catch (e) {}
    stIcon.set_icon_type(St.IconType.SYMBOLIC);
    stIcon.set_icon_name(fallbackSymbolic || "weather-few-clouds-symbolic");
}

function createWeatherIcon(iconKey, fallbackSymbolic, size, extraProps) {
    let props = Object.assign({
        icon_size: size || 20
    }, extraProps || {});
    let gicon = _getCustomWeatherGIcon(iconKey);
    if (gicon) {
        props.gicon = gicon;
        props.icon_type = St.IconType.FULLCOLOR;
    } else {
        props.icon_name = fallbackSymbolic || "weather-few-clouds-symbolic";
        props.icon_type = St.IconType.SYMBOLIC;
    }
    return new St.Icon(props);
}

let _moonGIconCache = {};

function _getCustomMoonGIcon(visualKind) {
    if (!visualKind) return null;
    if (Object.prototype.hasOwnProperty.call(_moonGIconCache, visualKind)) {
        return _moonGIconCache[visualKind];
    }
    try {
        let svgPath = GLib.build_filenamev([APPLET_PATH, "icons", "moon-" + visualKind + ".svg"]);
        if (GLib.file_test(svgPath, GLib.FileTest.IS_REGULAR)) {
            let gicon = Gio.icon_new_for_string(svgPath);
            _moonGIconCache[visualKind] = gicon;
            return gicon;
        }
    } catch (e) {}
    _moonGIconCache[visualKind] = null;
    return null;
}

function createMoonPhaseIcon(visualKind, size) {
    let props = { icon_size: size || 16 };
    let gicon = _getCustomMoonGIcon(visualKind);
    if (gicon) {
        props.gicon = gicon;
        props.icon_type = St.IconType.FULLCOLOR;
    } else {
        props.icon_name = "weather-clear-night-symbolic";
        props.icon_type = St.IconType.SYMBOLIC;
    }
    return new St.Icon(props);
}

const _MOON_SOUTH_MIRROR = {
    "new-moon": "new-moon",
    "waxing-crescent": "waning-crescent",
    "first-quarter": "last-quarter",
    "waxing-gibbous": "waning-gibbous",
    "full-moon": "full-moon",
    "waning-gibbous": "waxing-gibbous",
    "last-quarter": "first-quarter",
    "waning-crescent": "waxing-crescent"
};

function calculateMoonPhase(dateKey, latitude, longitude) {
    let safeLat = (typeof latitude === "number" && isFinite(latitude)) ? latitude : 52.52;
    let safeLon = (typeof longitude === "number" && isFinite(longitude)) ? longitude : 13.405;
    let isSouth = safeLat < 0;

    let now = new Date();
    let todayKey = _toDateKey(now);
    let evalUtcMs = now.getTime();
    if (dateKey && dateKey !== todayKey) {
        let parts = String(dateKey).split("-");
        if (parts.length === 3) {
            let y = parseInt(parts[0], 10);
            let m = parseInt(parts[1], 10);
            let d = parseInt(parts[2], 10);
            if (isFinite(y) && isFinite(m) && isFinite(d)) {
                let localEveningUtcHour = 21 - (safeLon / 15);
                evalUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) + localEveningUtcHour * 3600000;
            }
        }
    }

    let jd = evalUtcMs / 86400000 + 2440587.5;
    let T = (jd - 2451545.0) / 36525.0;
    let T2 = T * T;
    let T3 = T2 * T;
    let T4 = T3 * T;
    let R = Math.PI / 180;

    let D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
    let M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
    let Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;

    let elongDeg = D
        + 6.289 * Math.sin(Mp * R)
        - 2.100 * Math.sin(M * R)
        + 1.274 * Math.sin((2 * D - Mp) * R)
        + 0.658 * Math.sin(2 * D * R)
        - 0.214 * Math.sin(2 * Mp * R)
        - 0.110 * Math.sin(D * R);
    elongDeg = ((elongDeg % 360) + 360) % 360;

    let illumination = Math.round(((1 - Math.cos(elongDeg * R)) / 2) * 100);
    let kind = "full-moon";
    let label = IS_DE ? "Vollmond" : "Full Moon";

    if (elongDeg < 7 || elongDeg >= 353) {
        kind = "new-moon";
        label = IS_DE ? "Neumond" : "New Moon";
    } else if (elongDeg < 83) {
        kind = "waxing-crescent";
        label = IS_DE ? "Zunehmende Sichel" : "Waxing Crescent";
    } else if (elongDeg < 97) {
        kind = "first-quarter";
        label = IS_DE ? "Zunehmender Halbmond" : "First Quarter";
    } else if (elongDeg < 173) {
        kind = "waxing-gibbous";
        label = IS_DE ? "Zunehmender Mond" : "Waxing Gibbous";
    } else if (elongDeg < 187) {
        kind = "full-moon";
        label = IS_DE ? "Vollmond" : "Full Moon";
    } else if (elongDeg < 263) {
        kind = "waning-gibbous";
        label = IS_DE ? "Abnehmender Mond" : "Waning Gibbous";
    } else if (elongDeg < 277) {
        kind = "last-quarter";
        label = IS_DE ? "Abnehmender Halbmond" : "Last Quarter";
    } else {
        kind = "waning-crescent";
        label = IS_DE ? "Abnehmende Sichel" : "Waning Crescent";
    }

    let visualKind = isSouth ? (_MOON_SOUTH_MIRROR[kind] || kind) : kind;
    return {
        kind: kind,
        visualKind: visualKind,
        label: label,
        illumination: illumination,
        hemisphere: isSouth ? "south" : "north"
    };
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

let _soupSession = null;
function _getSoupSession() {
    if (!Soup) return null;
    if (_soupSession !== null) return _soupSession;
    try {
        if (Soup.MAJOR_VERSION >= 3) {
            _soupSession = new Soup.Session({ user_agent: USER_AGENT, timeout: 10 });
        } else if (typeof Soup.SessionAsync === "function") {
            _soupSession = new Soup.SessionAsync({ user_agent: USER_AGENT, timeout: 10 });
        } else {
            _soupSession = new Soup.Session({ user_agent: USER_AGENT, timeout: 10 });
        }
    } catch (e) {
        _soupSession = null;
    }
    return _soupSession;
}

function _httpGetJsonViaCurl(url, callback) {
    if (GLib.find_program_in_path("curl") === null) {
        callback(null);
        return;
    }
    try {
        let proc = Gio.Subprocess.new(
            ["curl", "-fsSL", "--max-time", "10", "-A", USER_AGENT, url],
            Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE
        );
        proc.communicate_utf8_async(null, null, (subproc, res) => {
            try {
                let [ok, stdout] = subproc.communicate_utf8_finish(res);
                if (ok && stdout && stdout.trim()) {
                    callback(JSON.parse(stdout.trim()));
                    return;
                }
            } catch (e) {}
            callback(null);
        });
    } catch (e) {
        callback(null);
    }
}

function _httpGetJson(url, callback) {
    let session = _getSoupSession();
    if (!session || !Soup) {
        _httpGetJsonViaCurl(url, callback);
        return;
    }

    try {
        let msg = Soup.Message.new("GET", url);
        if (!msg) {
            callback(null);
            return;
        }

        if (Soup.MAJOR_VERSION >= 3) {
            session.send_and_read_async(msg, GLib.PRIORITY_DEFAULT, null, (sess, res) => {
                try {
                    let gbytes = sess.send_and_read_finish(res);
                    if (!gbytes || msg.get_status() >= 400) {
                        callback(null);
                        return;
                    }
                    let raw = _decodeBytes(gbytes.get_data());
                    callback(JSON.parse(raw));
                } catch (e) {
                    callback(null);
                }
            });
        } else {
            session.queue_message(msg, (sess, message) => {
                try {
                    if (!message || message.status_code >= 400 || !message.response_body) {
                        callback(null);
                        return;
                    }
                    let raw = message.response_body.data;
                    callback(JSON.parse(raw));
                } catch (e) {
                    callback(null);
                }
            });
        }
    } catch (e) {
        _httpGetJsonViaCurl(url, callback);
    }
}

function mapWmoCode(code, isDay) {
    let day = (isDay !== false);
    switch (code) {
        case 0:
            return {
                iconKey: day ? "clear-day" : "clear-night",
                iconName: day ? "weather-clear-symbolic" : "weather-clear-night-symbolic",
                label: IS_DE ? (day ? "Klar" : "Klare Nacht") : "Clear"
            };
        case 1:
            return {
                iconKey: day ? "partly-cloudy-day" : "partly-cloudy-night",
                iconName: day ? "weather-few-clouds-symbolic" : "weather-few-clouds-night-symbolic",
                label: IS_DE ? "Überwiegend klar" : "Mainly clear"
            };
        case 2:
            return {
                iconKey: day ? "partly-cloudy-day" : "partly-cloudy-night",
                iconName: day ? "weather-few-clouds-symbolic" : "weather-few-clouds-night-symbolic",
                label: IS_DE ? "Teils bewölkt" : "Partly cloudy"
            };
        case 3:
            return {
                iconKey: "cloudy",
                iconName: "weather-overcast-symbolic",
                label: IS_DE ? "Bedeckt" : "Overcast"
            };
        case 45:
        case 48:
            return {
                iconKey: "fog",
                iconName: "weather-fog-symbolic",
                label: IS_DE ? "Nebel" : "Fog"
            };
        case 51:
        case 53:
        case 55:
        case 56:
        case 57:
            return {
                iconKey: "drizzle",
                iconName: "weather-showers-scattered-symbolic",
                label: IS_DE ? "Nieselregen" : "Drizzle"
            };
        case 61:
        case 63:
        case 65:
        case 66:
        case 67:
            return {
                iconKey: "rain",
                iconName: "weather-showers-symbolic",
                label: IS_DE ? "Regen" : "Rain"
            };
        case 71:
        case 73:
        case 75:
        case 77:
        case 85:
        case 86:
            return {
                iconKey: "snow",
                iconName: "weather-snow-symbolic",
                label: IS_DE ? "Schnee" : "Snow"
            };
        case 80:
        case 81:
        case 82:
            return {
                iconKey: "rain",
                iconName: "weather-showers-symbolic",
                label: IS_DE ? "Regenschauer" : "Rain showers"
            };
        case 95:
        case 96:
        case 99:
            return {
                iconKey: "storm",
                iconName: "weather-storm-symbolic",
                label: IS_DE ? "Gewitter" : "Thunderstorm"
            };
        default:
            return {
                iconKey: "cloudy",
                iconName: "weather-overcast-symbolic",
                label: IS_DE ? "Bewölkt" : "Cloudy"
            };
    }
}

function mapBrightSkyIcon(rawIcon, isDay) {
    let key = String(rawIcon || "").toLowerCase();
    switch (key) {
        case "clear-day":
            return { iconKey: "clear-day", iconName: "weather-clear-symbolic", label: IS_DE ? "Klar" : "Clear" };
        case "clear-night":
            return { iconKey: "clear-night", iconName: "weather-clear-night-symbolic", label: IS_DE ? "Klare Nacht" : "Clear" };
        case "partly-cloudy-day":
            return { iconKey: "partly-cloudy-day", iconName: "weather-few-clouds-symbolic", label: IS_DE ? "Teils bewölkt" : "Partly cloudy" };
        case "partly-cloudy-night":
            return { iconKey: "partly-cloudy-night", iconName: "weather-few-clouds-night-symbolic", label: IS_DE ? "Teils bewölkt" : "Partly cloudy" };
        case "cloudy":
            return { iconKey: "cloudy", iconName: "weather-overcast-symbolic", label: IS_DE ? "Bedeckt" : "Overcast" };
        case "fog":
            return { iconKey: "fog", iconName: "weather-fog-symbolic", label: IS_DE ? "Nebel" : "Fog" };
        case "wind":
            return { iconKey: "cloudy", iconName: "weather-overcast-symbolic", label: IS_DE ? "Windig" : "Windy" };
        case "rain":
            return { iconKey: "rain", iconName: "weather-showers-symbolic", label: IS_DE ? "Regen" : "Rain" };
        case "sleet":
        case "snow":
        case "hail":
            return { iconKey: "snow", iconName: "weather-snow-symbolic", label: IS_DE ? "Schnee" : "Snow" };
        case "thunderstorm":
            return { iconKey: "storm", iconName: "weather-storm-symbolic", label: IS_DE ? "Gewitter" : "Thunderstorm" };
        default:
            return mapWmoCode(2, isDay);
    }
}

function _parseCoords(query) {
    let m = /^\\s*(-?\\d+(?:\\.\\d+)?)\\s*[,;\\s]\\s*(-?\\d+(?:\\.\\d+)?)\\s*$/.exec(String(query || ""));
    if (!m) return null;
    let lat = parseFloat(m[1]);
    let lon = parseFloat(m[2]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        return null;
    }
    return { lat: lat, lon: lon };
}

function _extractHHmm(iso) {
    if (!iso) return null;
    let idx = String(iso).indexOf("T");
    if (idx === -1) return null;
    return String(iso).slice(idx + 1, idx + 6);
}

function _toDateKey(jsDate) {
    let y = jsDate.getFullYear();
    let m = String(jsDate.getMonth() + 1).padStart(2, "0");
    let d = String(jsDate.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
}

function _capitalizeFirst(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

var WeatherManager = class WeatherManager {
    constructor(config) {
        this._config = Object.assign({
            enabled: true,
            provider: "brightsky",
            autoLocation: true,
            location: "Hennickendorf",
            tempUnit: "celsius",
            windUnit: "kmh",
            refreshMinutes: 20
        }, config || {});

        this._snapshot = null;
        this._coordsCache = null;
        this._timerId = 0;
        this._loading = false;
        this._destroyed = false;
        this._requestSeq = 0;
    }

    applyIcon(stIcon, iconKey, fallbackSymbolic) {
        applyWeatherIcon(stIcon, iconKey, fallbackSymbolic);
    }

    configure(nextConfig) {
        let prev = this._config;
        this._config = Object.assign({}, prev, nextConfig || {});

        let sourceChanged = (
            prev.enabled !== this._config.enabled ||
            prev.provider !== this._config.provider ||
            prev.autoLocation !== this._config.autoLocation ||
            prev.location !== this._config.location
        );
        let intervalChanged = prev.refreshMinutes !== this._config.refreshMinutes;

        if (!this._config.enabled) {
            this._stopTimer();
            this.emit("weather-updated", this._snapshot);
            return;
        }

        if (sourceChanged) {
            this._coordsCache = null;
            this.refresh(true);
        } else {
            this.emit("weather-updated", this._snapshot);
        }

        if (intervalChanged || this._timerId === 0) {
            this._restartTimer();
        }
    }

    start() {
        if (!this._config.enabled) return;
        this._restartTimer();
        this.refresh(true);
    }

    _stopTimer() {
        if (this._timerId > 0) {
            Mainloop.source_remove(this._timerId);
            this._timerId = 0;
        }
    }

    _restartTimer() {
        this._stopTimer();
        if (!this._config.enabled || this._destroyed) return;
        let mins = parseInt(this._config.refreshMinutes, 10);
        if (!Number.isFinite(mins)) mins = 20;
        mins = Math.max(10, Math.min(120, mins));
        this._timerId = Mainloop.timeout_add_seconds(mins * 60, Lang.bind(this, () => {
            if (this._destroyed || !this._config.enabled) {
                this._timerId = 0;
                return GLib.SOURCE_REMOVE;
            }
            this.refresh(false);
            return GLib.SOURCE_CONTINUE;
        }));
    }

    destroy() {
        this._destroyed = true;
        this._stopTimer();
    }

    getSnapshot() {
        return this._snapshot;
    }

    isLoading() {
        return this._loading;
    }

    formatTemp(tempC) {
        if (tempC === null || tempC === undefined || isNaN(tempC)) return "--";
        let isF = this._config.tempUnit === "fahrenheit";
        let v = isF ? (tempC * 9 / 5 + 32) : tempC;
        return Math.round(v) + " °" + (isF ? "F" : "C");
    }

    formatShortTemp(tempC) {
        if (tempC === null || tempC === undefined || isNaN(tempC)) return "--";
        let isF = this._config.tempUnit === "fahrenheit";
        let v = isF ? (tempC * 9 / 5 + 32) : tempC;
        return Math.round(v) + "°";
    }

    formatWind(kmh) {
        if (kmh === null || kmh === undefined || isNaN(kmh)) return "--";
        if (this._config.windUnit === "ms") {
            return (kmh / 3.6).toFixed(1) + " m/s";
        }
        if (this._config.windUnit === "mph") {
            return Math.round(kmh * 0.621371) + " mph";
        }
        return Math.round(kmh) + " km/h";
    }

    formatWindDir(deg) {
        let dirs = IS_DE
            ? ["N", "NO", "O", "SO", "S", "SW", "W", "NW"]
            : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
        let idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
        return dirs[idx];
    }

    getDailyForDate(jsDate) {
        if (!this._snapshot || !Array.isArray(this._snapshot.daily) || !jsDate) {
            return null;
        }
        let key = _toDateKey(jsDate);
        for (let item of this._snapshot.daily) {
            if (item.dateKey === key) return item;
        }
        return null;
    }

    formatPanelText(showCondition, isVertical) {
        if (!this._snapshot || !this._snapshot.current) return "";
        let cur = this._snapshot.current;
        if (isVertical) {
            return this.formatShortTemp(cur.temperatureC);
        }
        if (showCondition && cur.label) {
            return cur.label + " " + this.formatTemp(cur.temperatureC);
        }
        return this.formatTemp(cur.temperatureC);
    }

    formatTooltipLine() {
        if (!this._snapshot || !this._snapshot.current) return "";
        let cur = this._snapshot.current;
        return this._snapshot.locationName + ": " +
            cur.label + ", " +
            this.formatTemp(cur.temperatureC) + " · " +
            this.formatWind(cur.windSpeedKmh) + " · " +
            cur.humidity + "%";
    }

    refresh(force) {
        if (!this._config.enabled || this._destroyed) return;
        if (this._loading && !force) return;

        this._loading = true;
        this._requestSeq++;
        let seq = this._requestSeq;
        this.emit("loading-changed", true);

        this._resolveLocation((coords) => {
            if (this._destroyed || seq !== this._requestSeq) return;
            if (!coords) {
                this._loading = false;
                this.emit("loading-changed", false);
                return;
            }
            this._fetchForecast(coords, (snapshot) => {
                if (this._destroyed || seq !== this._requestSeq) return;
                this._loading = false;
                this.emit("loading-changed", false);
                if (snapshot) {
                    this._snapshot = snapshot;
                    this.emit("weather-updated", snapshot);
                }
            });
        });
    }

    _resolveLocation(cb) {
        let locKey = (this._config.autoLocation ? "AUTO" : "MAN:" + String(this._config.location || "Hennickendorf").trim());
        if (this._coordsCache && this._coordsCache.key === locKey) {
            cb(this._coordsCache);
            return;
        }

        const resolveManual = () => {
            let trimmed = String(this._config.location || "Hennickendorf").trim() || "Hennickendorf";
            let direct = _parseCoords(trimmed);
            if (direct) {
                let res = {
                    key: locKey,
                    lat: direct.lat,
                    lon: direct.lon,
                    name: direct.lat.toFixed(2) + "°, " + direct.lon.toFixed(2) + "°"
                };
                this._coordsCache = res;
                cb(res);
                return;
            }

            let lang = IS_DE ? "de" : "en";
            let url = "https://geocoding-api.open-meteo.com/v1/search?name=" +
                encodeURIComponent(trimmed) + "&count=1&language=" + lang + "&format=json";
            _httpGetJson(url, (data) => {
                if (data && Array.isArray(data.results) && data.results.length > 0) {
                    let first = data.results[0];
                    let res = {
                        key: locKey,
                        lat: first.latitude,
                        lon: first.longitude,
                        name: first.name || trimmed
                    };
                    this._coordsCache = res;
                    cb(res);
                    return;
                }
                cb({ key: locKey, lat: 52.52, lon: 13.405, name: trimmed });
            });
        };

        if (this._config.autoLocation) {
            _httpGetJson("https://get.geojs.io/v1/ip/geo.json", (geo) => {
                if (geo && geo.latitude && geo.longitude) {
                    let lat = parseFloat(geo.latitude);
                    let lon = parseFloat(geo.longitude);
                    if (Number.isFinite(lat) && Number.isFinite(lon)) {
                        let res = {
                            key: locKey,
                            lat: lat,
                            lon: lon,
                            name: geo.city || geo.region || (lat.toFixed(2) + ", " + lon.toFixed(2))
                        };
                        this._coordsCache = res;
                        cb(res);
                        return;
                    }
                }
                resolveManual();
            });
        } else {
            resolveManual();
        }
    }

    _fetchForecast(coords, cb) {
        let url = "https://api.open-meteo.com/v1/forecast?latitude=" + coords.lat.toFixed(4) +
            "&longitude=" + coords.lon.toFixed(4) +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m" +
            "&hourly=temperature_2m,precipitation_probability,weather_code,is_day" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max" +
            "&forecast_days=14&timezone=auto";

        _httpGetJson(url, (data) => {
            if (!data || !data.current || !data.daily) {
                cb(null);
                return;
            }
            let snapshot = this._parseOpenMeteo(data, coords);
            if (this._config.provider === "brightsky") {
                this._enrichWithBrightSky(coords, snapshot, cb);
            } else {
                cb(snapshot);
            }
        });
    }

    _parseOpenMeteo(data, coords) {
        let cur = data.current;
        let isDay = cur.is_day !== 0;
        let curMeta = mapWmoCode(cur.weather_code, isDay);

        let nowPrefix = String(cur.time || "").slice(0, 13);
        let hTimes = (data.hourly && data.hourly.time) ? data.hourly.time : [];
        let startIdx = 0;
        if (nowPrefix) {
            for (let i = 0; i < hTimes.length; i++) {
                if (String(hTimes[i]).slice(0, 13) >= nowPrefix) {
                    startIdx = i;
                    break;
                }
            }
        }

        // Full 24-hour hourly forecast
        let hourly = [];
        for (let i = startIdx; i < Math.min(hTimes.length, startIdx + 24); i++) {
            let iso = String(hTimes[i]);
            let hDay = (data.hourly.is_day && data.hourly.is_day[i] !== undefined) ? (data.hourly.is_day[i] !== 0) : true;
            let meta = mapWmoCode(data.hourly.weather_code[i], hDay);
            hourly.push({
                isoTime: iso,
                hourLabel: iso.slice(11, 16),
                temperatureC: data.hourly.temperature_2m[i],
                precipProb: Math.round((data.hourly.precipitation_probability && data.hourly.precipitation_probability[i]) || 0),
                iconKey: meta.iconKey,
                iconName: meta.iconName,
                label: meta.label
            });
        }

        let daily = [];
        let dTimes = data.daily.time || [];
        for (let i = 0; i < dTimes.length; i++) {
            let meta = mapWmoCode(data.daily.weather_code[i], true);
            daily.push({
                dateKey: String(dTimes[i]),
                tempMinC: data.daily.temperature_2m_min[i],
                tempMaxC: data.daily.temperature_2m_max[i],
                precipProb: Math.round((data.daily.precipitation_probability_max && data.daily.precipitation_probability_max[i]) || 0),
                iconKey: meta.iconKey,
                iconName: meta.iconName,
                label: meta.label,
                sunrise: _extractHHmm(data.daily.sunrise && data.daily.sunrise[i]),
                sunset: _extractHHmm(data.daily.sunset && data.daily.sunset[i])
            });
        }

        return {
            provider: this._config.provider,
            locationName: coords.name,
            latitude: coords.lat,
            longitude: coords.lon,
            updatedAt: Date.now(),
            current: {
                temperatureC: cur.temperature_2m,
                feelsLikeC: cur.apparent_temperature,
                humidity: Math.round(cur.relative_humidity_2m || 0),
                windSpeedKmh: cur.wind_speed_10m || 0,
                windDirectionDeg: cur.wind_direction_10m || 0,
                pressureHpa: cur.surface_pressure != null ? Math.round(cur.surface_pressure) : null,
                isDay: isDay,
                iconKey: curMeta.iconKey,
                iconName: curMeta.iconName,
                label: curMeta.label
            },
            hourly: hourly,
            daily: daily,
            alerts: []
        };
    }

    _enrichWithBrightSky(coords, snapshot, cb) {
        let pending = 2;
        const done = () => {
            pending--;
            if (pending <= 0) cb(snapshot);
        };

        let curUrl = "https://api.brightsky.dev/current_weather?lat=" + coords.lat.toFixed(4) +
            "&lon=" + coords.lon.toFixed(4) + "&units=dwd";
        _httpGetJson(curUrl, (raw) => {
            try {
                let w = raw && raw.weather;
                if (w && typeof w.temperature === "number") {
                    let meta = mapBrightSkyIcon(w.icon, snapshot.current.isDay);
                    snapshot.current.temperatureC = w.temperature;
                    if (typeof w.relative_humidity === "number") snapshot.current.humidity = Math.round(w.relative_humidity);
                    if (typeof w.wind_speed_10 === "number") snapshot.current.windSpeedKmh = w.wind_speed_10;
                    if (typeof w.wind_direction_10 === "number") snapshot.current.windDirectionDeg = w.wind_direction_10;
                    if (typeof w.pressure_msl === "number") snapshot.current.pressureHpa = Math.round(w.pressure_msl);
                    snapshot.current.iconKey = meta.iconKey;
                    snapshot.current.iconName = meta.iconName;
                    snapshot.current.label = meta.label;
                }
            } catch (e) {}
            done();
        });

        let alertUrl = "https://api.brightsky.dev/alerts?lat=" + coords.lat.toFixed(4) +
            "&lon=" + coords.lon.toFixed(4);
        _httpGetJson(alertUrl, (raw) => {
            try {
                if (raw && Array.isArray(raw.alerts)) {
                    let seen = {};
                    let list = [];
                    for (let a of raw.alerts) {
                        let headline = String((IS_DE ? (a.headline_de || a.headline_en) : (a.headline_en || a.headline_de)) || "").trim();
                        if (!headline || seen[headline]) continue;
                        seen[headline] = true;
                        list.push({ headline: headline, severity: String(a.severity || "moderate") });
                        if (list.length >= 2) break;
                    }
                    snapshot.alerts = list;
                }
            } catch (e) {}
            done();
        });
    }
};
Signals.addSignalMethods(WeatherManager.prototype);

var WeatherView = class WeatherView {
    constructor(manager) {
        this._manager = manager;
        this._mode = "banner";
        this._bannerTab = "daily";
        this._hourlyOffset = 0;
        this._selectedDateKey = _toDateKey(new Date());
        this._palette = null;

        this.actor = new St.BoxLayout({
            style_class: "custom-cal-weather-banner",
            vertical: true,
            visible: false
        });
    }

    setMode(mode) {
        let normalized = (mode === "column") ? "column" : "banner";
        if (this._mode === normalized) return;
        this._mode = normalized;
        this._hourlyOffset = 0;
        this.actor.set_style_class_name(
            normalized === "column" ? "custom-cal-weather-column" : "custom-cal-weather-banner"
        );
        this.render(this._manager.getSnapshot(), this._manager.isLoading());
    }

    setSelectedDateKey(dateKey) {
        if (this._selectedDateKey === dateKey) return;
        this._selectedDateKey = dateKey;
        if (this.actor.visible && this._manager.getSnapshot()) {
            this.render(this._manager.getSnapshot(), this._manager.isLoading());
        }
    }

    setThemePalette(palette) {
        this._palette = palette;
        if (this.actor.visible && this._manager.getSnapshot()) {
            this.render(this._manager.getSnapshot(), this._manager.isLoading());
        }
    }

    _formatDayLabel(dateKey, idx) {
        if (idx === 0) return IS_DE ? "Heute" : "Today";
        if (idx === 1) return IS_DE ? "Morgen" : "Tomorrow";
        if (idx === 2) return IS_DE ? "Übermorgen" : "Day after tomorrow";
        try {
            let parts = dateKey.split("-");
            let dt = GLib.DateTime.new_local(parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2], 10), 12, 0, 0);
            let s = dt.format("%A");
            return s ? _capitalizeFirst(s.trim()) : dateKey.slice(5);
        } catch (e) {
            return dateKey.slice(5);
        }
    }

    _makeRefreshButton(loading) {
        let btn = new St.Button({
            style_class: "custom-cal-weather-refresh-btn",
            reactive: !loading,
            can_focus: true
        });
        btn.set_child(new St.Icon({
            icon_name: "view-refresh-symbolic",
            icon_type: St.IconType.SYMBOLIC,
            icon_size: 15
        }));
        btn.connect("clicked", Lang.bind(this, () => {
            this._manager.refresh(true);
        }));
        return btn;
    }

    _buildHourlyCarousel(allHours, pageSize, compactLabels, snapshot, loading) {
        let total = allHours.length;
        let maxOffset = Math.max(0, total - pageSize);
        if (this._hourlyOffset > maxOffset) this._hourlyOffset = maxOffset;
        if (this._hourlyOffset < 0) this._hourlyOffset = 0;

        let step = Math.max(2, Math.floor(pageSize / 2));
        let canPrev = this._hourlyOffset > 0;
        let canNext = this._hourlyOffset < maxOffset;

        let wrap = new St.BoxLayout({
            style_class: "custom-cal-weather-hourly-wrap",
            vertical: true,
            x_expand: true,
            reactive: true
        });

        wrap.connect("scroll-event", Lang.bind(this, (actor, event) => {
            let dir = event.get_scroll_direction();
            if (dir === Clutter.ScrollDirection.UP || dir === Clutter.ScrollDirection.LEFT) {
                if (this._hourlyOffset > 0) {
                    this._hourlyOffset = Math.max(0, this._hourlyOffset - step);
                    this.render(snapshot, loading);
                }
                return Clutter.EVENT_STOP;
            }
            if (dir === Clutter.ScrollDirection.DOWN || dir === Clutter.ScrollDirection.RIGHT) {
                if (this._hourlyOffset < maxOffset) {
                    this._hourlyOffset = Math.min(maxOffset, this._hourlyOffset + step);
                    this.render(snapshot, loading);
                }
                return Clutter.EVENT_STOP;
            }
            return Clutter.EVENT_PROPAGATE;
        }));

        // Header bar with range label + prev/next buttons
        let navRow = new St.BoxLayout({
            style_class: "custom-cal-weather-hourly-nav",
            vertical: false,
            x_expand: true
        });
        let rangeStart = total > 0 ? (this._hourlyOffset + 1) : 0;
        let rangeEnd = Math.min(total, this._hourlyOffset + pageSize);
        navRow.add(new St.Label({
            style_class: "custom-cal-weather-section-title",
            text: (IS_DE ? "Stündlich (" : "Hourly (") + rangeStart + "–" + rangeEnd + " / " + total + (IS_DE ? " Std.)" : "h)"),
            y_align: Clutter.ActorAlign.CENTER
        }), { expand: true, x_fill: true });

        let prevBtn = new St.Button({
            style_class: canPrev ? "custom-cal-weather-pager-btn" : "custom-cal-weather-pager-btn custom-cal-weather-pager-disabled",
            label: "‹",
            reactive: canPrev
        });
        prevBtn.connect("clicked", Lang.bind(this, () => {
            this._hourlyOffset = Math.max(0, this._hourlyOffset - step);
            this.render(snapshot, loading);
        }));

        let nextBtn = new St.Button({
            style_class: canNext ? "custom-cal-weather-pager-btn" : "custom-cal-weather-pager-btn custom-cal-weather-pager-disabled",
            label: "›",
            reactive: canNext
        });
        nextBtn.connect("clicked", Lang.bind(this, () => {
            this._hourlyOffset = Math.min(maxOffset, this._hourlyOffset + step);
            this.render(snapshot, loading);
        }));

        navRow.add_actor(prevBtn);
        navRow.add_actor(nextBtn);
        wrap.add_actor(navRow);

        let strip = new St.BoxLayout({
            style_class: "custom-cal-weather-strip",
            vertical: false,
            x_expand: true
        });
        let visibleHours = allHours.slice(this._hourlyOffset, this._hourlyOffset + pageSize);
        for (let h of visibleHours) {
            let card = new St.Bin({
                style_class: "custom-cal-weather-strip-item",
                x_expand: true,
                x_fill: true,
                y_fill: true,
                reactive: true,
                track_hover: true
            });
            let cell = new St.BoxLayout({
                style_class: "custom-cal-weather-strip-inner",
                vertical: true,
                x_expand: true
            });
            cell.add(new St.Label({
                style_class: "custom-cal-weather-strip-label",
                text: compactLabels ? (h.hourLabel.slice(0, 2) + "h") : h.hourLabel
            }), { x_fill: false, x_align: St.Align.MIDDLE });
            cell.add(createWeatherIcon(h.iconKey, h.iconName, compactLabels ? 22 : 24), {
                x_fill: false,
                x_align: St.Align.MIDDLE
            });
            cell.add(new St.Label({
                style_class: "custom-cal-weather-strip-temp",
                text: this._manager.formatShortTemp(h.temperatureC)
            }), { x_fill: false, x_align: St.Align.MIDDLE });
            cell.add(new St.Label({
                style_class: "custom-cal-weather-strip-precip",
                text: h.precipProb > 0 ? (h.precipProb + "%") : " "
            }), { x_fill: false, x_align: St.Align.MIDDLE });
            card.set_child(cell);
            strip.add(card, { expand: true, x_fill: true });
        }
        wrap.add_actor(strip);
        return wrap;
    }

    _makeTableCell(colClass, child, hAlign) {
        let cell = new St.BoxLayout({
            style_class: colClass,
            vertical: false
        });
        cell.add(child, {
            expand: true,
            x_fill: false,
            x_align: hAlign,
            y_fill: false,
            y_align: St.Align.MIDDLE
        });
        return cell;
    }

    _makeRowSeparator() {
        return new St.Bin({
            style_class: "custom-cal-weather-row-sep",
            x_expand: true
        });
    }

    _buildDailyTable(days, showConditionText) {
        let table = new St.BoxLayout({
            style_class: "custom-cal-weather-table",
            vertical: true,
            x_expand: true
        });

        // Table column header (identical St.BoxLayout cells + St.Align as data rows)
        let headRow = new St.BoxLayout({
            style_class: "custom-cal-weather-table-header",
            vertical: false,
            x_expand: true
        });
        let hDay = new St.Label({
            style_class: "custom-cal-weather-th",
            text: IS_DE ? "Tag" : "Day"
        });
        hDay.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
        if (showConditionText) {
            headRow.add_actor(this._makeTableCell("custom-cal-weather-col-day-wide", hDay, St.Align.START));
        } else {
            headRow.add(hDay, { expand: true, x_fill: true, y_align: St.Align.MIDDLE });
        }

        if (showConditionText) {
            let hCond = new St.Label({
                style_class: "custom-cal-weather-th",
                text: IS_DE ? "Wetter" : "Condition"
            });
            hCond.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
            headRow.add(hCond, { expand: true, x_fill: true, y_align: St.Align.MIDDLE });
        } else {
            let hSky = new St.Label({
                style_class: "custom-cal-weather-th",
                text: IS_DE ? "Wetter" : "Sky"
            });
            hSky.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
            headRow.add_actor(this._makeTableCell("custom-cal-weather-col-icon", hSky, St.Align.MIDDLE));
        }

        let hRain = new St.Label({
            style_class: "custom-cal-weather-th",
            text: IS_DE ? "Regen" : "Rain"
        });
        hRain.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
        headRow.add_actor(this._makeTableCell("custom-cal-weather-col-precip", hRain, St.Align.END));

        let hTemps = new St.Label({
            style_class: "custom-cal-weather-th",
            text: IS_DE ? "Max / Min" : "Hi / Lo"
        });
        hTemps.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
        headRow.add_actor(this._makeTableCell("custom-cal-weather-col-temps", hTemps, St.Align.END));

        table.add_actor(headRow);
        table.add_actor(this._makeRowSeparator());

        for (let i = 0; i < days.length; i++) {
            let d = days[i];
            let isSel = d.dateKey === this._selectedDateKey;
            let rowBox = new St.BoxLayout({
                style_class: isSel
                    ? "custom-cal-weather-day-row custom-cal-weather-day-row-selected"
                    : "custom-cal-weather-day-row",
                vertical: false,
                x_expand: true,
                reactive: true,
                track_hover: true
            });
            if (isSel && this._palette) {
                rowBox.set_style("background-color: " + this._palette.accentSoftBg + "; border-radius: " + this._palette.buttonRadius + ";");
            }

            let dayLbl = new St.Label({
                style_class: "custom-cal-weather-day-name",
                text: this._formatDayLabel(d.dateKey, i)
            });
            dayLbl.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
            if (showConditionText) {
                rowBox.add_actor(this._makeTableCell("custom-cal-weather-col-day-wide", dayLbl, St.Align.START));
            } else {
                rowBox.add(dayLbl, { expand: true, x_fill: true, y_align: St.Align.MIDDLE });
            }

            if (showConditionText) {
                let condBox = new St.BoxLayout({
                    style_class: "custom-cal-weather-cond-cell",
                    vertical: false,
                    y_align: Clutter.ActorAlign.CENTER
                });
                condBox.add_actor(createWeatherIcon(d.iconKey, d.iconName, 20, {
                    y_align: Clutter.ActorAlign.CENTER
                }));
                let condLbl = new St.Label({
                    style_class: "custom-cal-weather-day-cond",
                    text: d.label || "",
                    y_align: Clutter.ActorAlign.CENTER
                });
                condLbl.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
                condBox.add(condLbl, { expand: true, x_fill: true });
                rowBox.add(condBox, { expand: true, x_fill: true });
            } else {
                let iconActor = createWeatherIcon(d.iconKey, d.iconName, 20);
                rowBox.add_actor(this._makeTableCell("custom-cal-weather-col-icon", iconActor, St.Align.MIDDLE));
            }

            let precipLbl = new St.Label({
                style_class: "custom-cal-weather-day-precip",
                text: d.precipProb > 0 ? (d.precipProb + "%") : "–"
            });
            precipLbl.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
            rowBox.add_actor(this._makeTableCell("custom-cal-weather-col-precip", precipLbl, St.Align.END));

            let tempsLbl = new St.Label({
                style_class: "custom-cal-weather-day-temps",
                text: this._manager.formatShortTemp(d.tempMaxC) + " / " + this._manager.formatShortTemp(d.tempMinC)
            });
            tempsLbl.get_clutter_text().ellipsize = Pango.EllipsizeMode.NONE;
            rowBox.add_actor(this._makeTableCell("custom-cal-weather-col-temps", tempsLbl, St.Align.END));

            let targetKey = d.dateKey;
            rowBox.connect("button-press-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() === Clutter.BUTTON_PRIMARY) {
                    return Clutter.EVENT_STOP;
                }
                return Clutter.EVENT_PROPAGATE;
            }));
            rowBox.connect("button-release-event", Lang.bind(this, (actor, event) => {
                if (event.get_button() === Clutter.BUTTON_PRIMARY) {
                    this.emit("select-date", targetKey);
                    return Clutter.EVENT_STOP;
                }
                return Clutter.EVENT_PROPAGATE;
            }));
            table.add_actor(rowBox);
            if (i < days.length - 1) {
                table.add_actor(this._makeRowSeparator());
            }
        }

        return table;
    }

    render(snapshot, loading) {
        this.actor.destroy_all_children();

        if (!snapshot || !snapshot.current) {
            let msg = new St.Label({
                style_class: "custom-cal-weather-meta",
                text: loading
                    ? (IS_DE ? "Wetterdaten werden geladen…" : "Loading weather…")
                    : (IS_DE ? "Keine Wetterdaten verfügbar" : "No weather data available")
            });
            this.actor.add_actor(msg);
            return;
        }

        if (this._mode === "column") {
            this._renderColumn(snapshot, loading);
        } else {
            this._renderBanner(snapshot, loading);
        }
    }

    _renderBanner(snapshot, loading) {
        let cur = snapshot.current;
        let todayDaily = (snapshot.daily && snapshot.daily.length > 0) ? snapshot.daily[0] : null;
        let allHours = (snapshot.hourly || []).slice(0, 24);

        if (snapshot.alerts && snapshot.alerts.length > 0) {
            let alertBox = new St.BoxLayout({
                style_class: "custom-cal-weather-alert-bar",
                vertical: false,
                x_expand: true
            });
            alertBox.add_actor(new St.Icon({
                icon_name: "dialog-warning-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 15
            }));
            let alertLabel = new St.Label({
                style_class: "custom-cal-weather-alert-text",
                text: snapshot.alerts[0].headline
            });
            alertLabel.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
            alertBox.add(alertLabel, { expand: true, x_fill: true });
            this.actor.add_actor(alertBox);
        }

        // Top row: Current weather on left + tab switcher & refresh on right
        let topRow = new St.BoxLayout({
            style_class: "custom-cal-weather-banner-row",
            vertical: false,
            x_expand: true
        });

        let leftBox = new St.BoxLayout({
            style_class: "custom-cal-weather-current-box",
            vertical: false,
            x_expand: true
        });
        leftBox.add_actor(createWeatherIcon(cur.iconKey, cur.iconName, 40, {
            style_class: "custom-cal-weather-hero-icon",
            y_align: Clutter.ActorAlign.CENTER
        }));

        let curTextCol = new St.BoxLayout({ vertical: true, x_expand: true });
        let curTop = new St.BoxLayout({ style_class: "custom-cal-weather-headline-row", vertical: false });
        curTop.add_actor(new St.Label({
            style_class: "custom-cal-weather-temp-main",
            text: this._manager.formatTemp(cur.temperatureC)
        }));
        let condLabel = new St.Label({
            style_class: "custom-cal-weather-condition",
            text: cur.label + " · " + snapshot.locationName,
            y_align: Clutter.ActorAlign.END
        });
        condLabel.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        curTop.add(condLabel, { expand: true, x_fill: true });
        curTextCol.add_actor(curTop);

        let metaParts = [
            (IS_DE ? "Gefühlt " : "Feels ") + this._manager.formatTemp(cur.feelsLikeC),
            this._manager.formatWind(cur.windSpeedKmh) + " " + this._manager.formatWindDir(cur.windDirectionDeg),
            cur.humidity + "%"
        ];
        if (todayDaily && todayDaily.sunrise && todayDaily.sunset) {
            metaParts.push("☀ " + todayDaily.sunrise + "/" + todayDaily.sunset);
        }
        let bannerMoon = calculateMoonPhase(this._selectedDateKey, snapshot.latitude, snapshot.longitude);
        metaParts.push(bannerMoon.label + " (" + bannerMoon.illumination + "%)");
        let metaLabel = new St.Label({
            style_class: "custom-cal-weather-meta",
            text: metaParts.join(" · ")
        });
        metaLabel.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        curTextCol.add_actor(metaLabel);
        leftBox.add(curTextCol, { expand: true, x_fill: true });
        topRow.add(leftBox, { expand: true, x_fill: true });

        let ctrlRow = new St.BoxLayout({
            style_class: "custom-cal-weather-ctrl-row",
            vertical: false,
            x_align: Clutter.ActorAlign.END,
            y_align: Clutter.ActorAlign.CENTER
        });

        let tabDailyBtn = new St.Button({
            style_class: this._bannerTab === "daily" ? "custom-cal-weather-tab custom-cal-weather-tab-active" : "custom-cal-weather-tab",
            label: IS_DE ? "5-Tage-Tabelle" : "5-Day Table"
        });
        tabDailyBtn.connect("clicked", Lang.bind(this, () => {
            if (this._bannerTab !== "daily") {
                this._bannerTab = "daily";
                this.render(snapshot, loading);
            }
        }));
        let tabHourlyBtn = new St.Button({
            style_class: this._bannerTab === "hourly" ? "custom-cal-weather-tab custom-cal-weather-tab-active" : "custom-cal-weather-tab",
            label: IS_DE ? ("Stündlich (" + allHours.length + " Std.)") : ("Hourly (" + allHours.length + "h)")
        });
        tabHourlyBtn.connect("clicked", Lang.bind(this, () => {
            if (this._bannerTab !== "hourly") {
                this._bannerTab = "hourly";
                this.render(snapshot, loading);
            }
        }));
        ctrlRow.add_actor(tabDailyBtn);
        ctrlRow.add_actor(tabHourlyBtn);
        ctrlRow.add_actor(this._makeRefreshButton(loading));
        topRow.add_actor(ctrlRow);
        this.actor.add_actor(topRow);

        // Full-width forecast section below header: Tabular 5-day OR 24h navigable hourly strip
        let forecastWrap = new St.BoxLayout({
            style_class: "custom-cal-weather-col-section",
            vertical: true,
            x_expand: true
        });
        if (this._bannerTab === "daily") {
            let days = (snapshot.daily || []).slice(0, 5);
            forecastWrap.add_actor(this._buildDailyTable(days, true));
        } else {
            forecastWrap.add_actor(this._buildHourlyCarousel(allHours, 8, false, snapshot, loading));
        }
        this.actor.add_actor(forecastWrap);
    }

    _renderColumn(snapshot, loading) {
        let cur = snapshot.current;
        let todayDaily = (snapshot.daily && snapshot.daily.length > 0) ? snapshot.daily[0] : null;
        let allHours = (snapshot.hourly || []).slice(0, 24);

        // Header: Location + condition + refresh
        let headerRow = new St.BoxLayout({
            style_class: "custom-cal-weather-col-header",
            vertical: false,
            x_expand: true
        });
        let titleCol = new St.BoxLayout({ vertical: true, x_expand: true });
        let locLabel = new St.Label({
            style_class: "custom-cal-events-date-label",
            text: snapshot.locationName
        });
        locLabel.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        titleCol.add_actor(locLabel);
        titleCol.add_actor(new St.Label({
            style_class: "custom-cal-weather-condition",
            text: cur.label
        }));
        headerRow.add(titleCol, { expand: true, x_fill: true });
        headerRow.add_actor(this._makeRefreshButton(loading));
        this.actor.add_actor(headerRow);

        if (snapshot.alerts && snapshot.alerts.length > 0) {
            let alertBox = new St.BoxLayout({
                style_class: "custom-cal-weather-alert-bar",
                vertical: false,
                x_expand: true
            });
            alertBox.add_actor(new St.Icon({
                icon_name: "dialog-warning-symbolic",
                icon_type: St.IconType.SYMBOLIC,
                icon_size: 15
            }));
            let alertLabel = new St.Label({
                style_class: "custom-cal-weather-alert-text",
                text: snapshot.alerts[0].headline
            });
            alertLabel.get_clutter_text().line_wrap = true;
            alertBox.add(alertLabel, { expand: true, x_fill: true });
            this.actor.add_actor(alertBox);
        }

        // Hero temp reading
        let heroRow = new St.BoxLayout({
            style_class: "custom-cal-weather-col-hero",
            vertical: false,
            x_expand: true
        });
        heroRow.add_actor(createWeatherIcon(cur.iconKey, cur.iconName, 44, {
            style_class: "custom-cal-weather-hero-icon",
            y_align: Clutter.ActorAlign.CENTER
        }));
        heroRow.add_actor(new St.Label({
            style_class: "custom-cal-weather-temp-hero",
            text: this._manager.formatTemp(cur.temperatureC),
            y_align: Clutter.ActorAlign.CENTER
        }));
        let feelsCol = new St.BoxLayout({ vertical: true, x_expand: true, x_align: Clutter.ActorAlign.END, y_align: Clutter.ActorAlign.CENTER });
        feelsCol.add_actor(new St.Label({
            style_class: "custom-cal-weather-meta",
            text: (IS_DE ? "Gefühlt " : "Feels ") + this._manager.formatTemp(cur.feelsLikeC),
            x_align: Clutter.ActorAlign.END
        }));
        if (cur.pressureHpa !== null) {
            feelsCol.add_actor(new St.Label({
                style_class: "custom-cal-weather-meta-mono",
                text: cur.pressureHpa + " hPa",
                x_align: Clutter.ActorAlign.END
            }));
        }
        heroRow.add(feelsCol, { expand: true, x_fill: true });
        this.actor.add_actor(heroRow);

        // Metrics rows
        let metricsBox = new St.BoxLayout({ style_class: "custom-cal-weather-col-section", vertical: true, x_expand: true });
        const addMetric = (k, v) => {
            let mr = new St.BoxLayout({ vertical: false, x_expand: true });
            mr.add(new St.Label({ style_class: "custom-cal-weather-meta", text: k }), { expand: true, x_fill: true });
            mr.add_actor(new St.Label({ style_class: "custom-cal-weather-meta-mono", text: v }));
            metricsBox.add_actor(mr);
        };
        addMetric(IS_DE ? "Wind" : "Wind", this._manager.formatWind(cur.windSpeedKmh) + " " + this._manager.formatWindDir(cur.windDirectionDeg));
        addMetric(IS_DE ? "Luftfeuchtigkeit" : "Humidity", cur.humidity + "%");
        if (todayDaily && todayDaily.sunrise) {
            addMetric(IS_DE ? "Sonnenaufgang" : "Sunrise", todayDaily.sunrise);
        }
        if (todayDaily && todayDaily.sunset) {
            addMetric(IS_DE ? "Sonnenuntergang" : "Sunset", todayDaily.sunset);
        }
        let moon = calculateMoonPhase(this._selectedDateKey, snapshot.latitude, snapshot.longitude);
        let moonRow = new St.BoxLayout({ vertical: false, x_expand: true });
        moonRow.add(new St.Label({
            style_class: "custom-cal-weather-meta",
            text: IS_DE ? "Mondphase" : "Moon phase"
        }), { expand: true, x_fill: true, y_align: St.Align.MIDDLE });
        let moonValBox = new St.BoxLayout({
            style_class: "custom-cal-weather-moon-value",
            vertical: false
        });
        moonValBox.add(createMoonPhaseIcon(moon.visualKind, 16), {
            y_fill: false,
            y_align: St.Align.MIDDLE
        });
        let moonNameLbl = new St.Label({
            style_class: "custom-cal-weather-moon-name",
            text: moon.label
        });
        moonNameLbl.get_clutter_text().ellipsize = Pango.EllipsizeMode.END;
        moonValBox.add(moonNameLbl, {
            y_fill: false,
            y_align: St.Align.MIDDLE
        });
        moonValBox.add(new St.Label({
            style_class: "custom-cal-weather-moon-pct",
            text: "(" + moon.illumination + "%)"
        }), {
            y_fill: false,
            y_align: St.Align.MIDDLE
        });
        moonRow.add(moonValBox, {
            y_fill: false,
            y_align: St.Align.MIDDLE
        });
        metricsBox.add_actor(moonRow);
        this.actor.add_actor(metricsBox);

        // 24-hour navigable strip (6 visible per page, ‹ / › + mouse wheel)
        let hourlySection = new St.BoxLayout({ style_class: "custom-cal-weather-col-section", vertical: true, x_expand: true });
        hourlySection.add_actor(this._buildHourlyCarousel(allHours, 6, true, snapshot, loading));
        this.actor.add_actor(hourlySection);

        // Tabular 5-day forecast with full weekday names
        let dailySection = new St.BoxLayout({ style_class: "custom-cal-weather-col-section", vertical: true, x_expand: true });
        dailySection.add_actor(new St.Label({
            style_class: "custom-cal-weather-section-title",
            text: IS_DE ? "5-Tage-Vorhersage" : "5-Day Forecast"
        }));
        let days = (snapshot.daily || []).slice(0, 5);
        dailySection.add_actor(this._buildDailyTable(days, false));
        this.actor.add_actor(dailySection);
    }
};
Signals.addSignalMethods(WeatherView.prototype);
`;
}
