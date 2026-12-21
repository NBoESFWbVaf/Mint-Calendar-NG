// -*- mode: js; js-indent-level: 4; indent-tabs-mode: nil -*-
// 1:1 Kalender-Grid mit gepoolten 42 Tageszellen (kein Lag, kein Actor-Leak), Terminpunkten & GTK3-Systemakzent

const Clutter = imports.gi.Clutter;
const Gio = imports.gi.Gio;
const GLib = imports.gi.GLib;
const Lang = imports.lang;
const St = imports.gi.St;
const Signals = imports.signals;
const Cinnamon = imports.gi.Cinnamon;
const Mainloop = imports.mainloop;

const MSECS_IN_DAY = 24 * 60 * 60 * 1000;
const FIRST_WEEKDAY_KEY = 'first-day-of-week';
const DESKTOP_SCHEMA = 'org.cinnamon.desktop.interface';
const MAX_DOTS = 4;

function _sameDay(dateA, dateB) {
    return (dateA.getDate() == dateB.getDate() &&
            dateA.getMonth() == dateB.getMonth() &&
            dateA.getFullYear() == dateB.getFullYear());
}

function _today(date) {
    let today = new Date();
    return _sameDay(date, today);
}

function _isWorkDay(date) {
    return date.getDay() != 0 && date.getDay() != 6;
}

function _getCalendarDayAbbreviation(dayNumber) {
    let abbreviations = [
        new Date(2014, 2, 2).toLocaleFormat('%a'),
        new Date(2014, 2, 3).toLocaleFormat('%a'),
        new Date(2014, 2, 4).toLocaleFormat('%a'),
        new Date(2014, 2, 5).toLocaleFormat('%a'),
        new Date(2014, 2, 6).toLocaleFormat('%a'),
        new Date(2014, 2, 7).toLocaleFormat('%a'),
        new Date(2014, 2, 8).toLocaleFormat('%a')
    ];
    return abbreviations[dayNumber].replace(/\.$/, '');
}

var Calendar = class Calendar {
    constructor(settings, events_manager) {
        this.events_manager = events_manager;
        this._weekStart = Cinnamon.util_get_week_start();
        this.settings = settings;
        this._palette = null;

        this._update_id = 0;
        this._set_date_idle_id = 0;
        this._daySlots = [];
        this._weekLabels = [];
        this._weekCells = [];
        this._weekdayLabels = [];
        this._calColumnWidth = 400;

        this.settings.bindWithObject(this, "show-week-numbers", "show_week_numbers", this._onSettingsChange);
        this.desktop_settings = new Gio.Settings({ schema_id: DESKTOP_SCHEMA });
        this._firstWeekdaySignalId = this.desktop_settings.connect("changed::" + FIRST_WEEKDAY_KEY, Lang.bind(this, this._onSettingsChange));

        this.events_enabled = this.events_manager.is_active();
        this.events_manager.connect("events-updated", this._events_updated.bind(this));
        this.events_manager.connect("events-manager-ready", this._update_events_enabled.bind(this));
        this.events_manager.connect("has-calendars-changed", this._update_events_enabled.bind(this));

        this._selectedDate = new Date();

        this.actor = new St.BoxLayout({
            vertical: true,
            reactive: true
        });
        this.actor.connect('scroll-event', Lang.bind(this, this._onScroll));

        this._buildStructure();
    }

    destroy() {
        this._cancel_update();
        if (this._set_date_idle_id > 0) {
            Mainloop.source_remove(this._set_date_idle_id);
            this._set_date_idle_id = 0;
        }
        if (this._firstWeekdaySignalId > 0) {
            this.desktop_settings.disconnect(this._firstWeekdaySignalId);
            this._firstWeekdaySignalId = 0;
        }
    }

    setColumnWidth(width) {
        let w = parseInt(width, 10);
        if (!Number.isFinite(w)) return;
        this._calColumnWidth = Math.max(280, Math.min(560, w));
        this._applyCellDimensions();
    }

    _applyCellDimensions() {
        let paddingX = 40;
        let kwWidth = this.show_week_numbers ? 38 : 0;
        let gaps = (this.show_week_numbers ? 7 : 6) * 3;
        let avail = this._calColumnWidth - paddingX - kwWidth - gaps;
        let cellW = Math.max(30, Math.floor(avail / 7));
        let cellH = Math.max(34, Math.min(48, Math.round(cellW * 0.98)));

        for (let lbl of this._weekdayLabels) {
            lbl.set_width(cellW);
        }
        for (let wkCell of this._weekCells) {
            if (wkCell) wkCell.set_height(cellH);
        }
        for (let slot of this._daySlots) {
            slot.cell.set_size(cellW, cellH);
            slot.button.set_size(cellW, cellH);
        }
    }

    setThemePalette(palette) {
        this._palette = palette;
        this._queue_update();
    }

    refreshEventsState() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _events_updated() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _cancel_update() {
        if (this._update_id > 0) {
            Mainloop.source_remove(this._update_id);
            this._update_id = 0;
        }
    }

    _queue_update() {
        this._cancel_update();
        this._update_id = Mainloop.idle_add(Lang.bind(this, this._idle_do_update));
    }

    _idle_do_update() {
        this._update_id = 0;
        this._update();
        return GLib.SOURCE_REMOVE;
    }

    _queue_set_date_idle(date) {
        this.setDate(date, false);
        this._set_date_idle_id = 0;
        return GLib.SOURCE_REMOVE;
    }

    queue_set_date(date) {
        if (this._set_date_idle_id > 0) {
            Mainloop.source_remove(this._set_date_idle_id);
            this._set_date_idle_id = 0;
        }
        this._set_date_idle_id = Mainloop.timeout_add(16, this._queue_set_date_idle.bind(this, date));
    }

    _update_events_enabled() {
        this.events_enabled = this.events_manager.is_active();
        this._queue_update();
    }

    _onSettingsChange(object, key) {
        if (key == FIRST_WEEKDAY_KEY) {
            this._weekStart = Cinnamon.util_get_week_start();
        }
        this._buildGridTable();
        this._update();
    }

    setDate(date, forceReload) {
        if (!_sameDay(date, this._selectedDate)) {
            this._selectedDate = date;
            this.emit('selected-date-changed', this._selectedDate);
            this._update();
        } else if (forceReload) {
            this._update();
        }
    }

    getSelectedDate() {
        return this._selectedDate;
    }

    todaySelected() {
        return _today(this._selectedDate);
    }

    _buildStructure() {
        let navBar = new St.BoxLayout({
            style_class: 'custom-cal-nav-bar',
            vertical: false,
            x_expand: true
        });

        let prevYearBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '«' });
        prevYearBtn.connect('clicked', Lang.bind(this, this._onPrevYearButtonClicked));

        let prevMonthBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '‹' });
        prevMonthBtn.connect('clicked', Lang.bind(this, this._onPrevMonthButtonClicked));

        let centerTitle = new St.BoxLayout({
            vertical: false,
            x_expand: true,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER
        });
        this._monthLabel = new St.Label({ style_class: 'custom-cal-month-label' });
        this._yearLabel = new St.Label({ style_class: 'custom-cal-year-label' });
        centerTitle.add_actor(this._monthLabel);
        centerTitle.add_actor(this._yearLabel);

        let nextMonthBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '›' });
        nextMonthBtn.connect('clicked', Lang.bind(this, this._onNextMonthButtonClicked));

        let nextYearBtn = new St.Button({ style_class: 'custom-cal-nav-btn', label: '»' });
        nextYearBtn.connect('clicked', Lang.bind(this, this._onNextYearButtonClicked));

        navBar.add_actor(prevYearBtn);
        navBar.add_actor(prevMonthBtn);
        navBar.add_actor(centerTitle);
        navBar.add_actor(nextMonthBtn);
        navBar.add_actor(nextYearBtn);
        this.actor.add_actor(navBar);

        this._table = new St.Table({
            homogeneous: false,
            style_class: 'custom-cal-table',
            reactive: true
        });
        this.actor.add_actor(this._table);

        let footer = new St.BoxLayout({
            style_class: 'custom-cal-footer',
            vertical: false,
            x_expand: true
        });
        let hintLabel = new St.Label({
            style_class: 'custom-cal-footer-text',
            text: 'Mausrad wechselt Monat',
            x_expand: true
        });
        this._footerWeekLabel = new St.Label({
            style_class: 'custom-cal-footer-text',
            text: ''
        });
        footer.add_actor(hintLabel);
        footer.add_actor(this._footerWeekLabel);
        this.actor.add_actor(footer);

        this._buildGridTable();
        this._update();
    }

    // Allocates header + 6x7 pooled day cells ONCE (rebuilt only if show_week_numbers or weekStart changes)
    _buildGridTable() {
        let offsetCols = this.show_week_numbers ? 1 : 0;
        this._table.destroy_all_children();
        this._daySlots = [];
        this._weekLabels = [];
        this._weekCells = [];
        this._weekdayLabels = [];

        if (this.show_week_numbers) {
            let kwHeader = new St.Label({
                style_class: 'custom-cal-kw-heading',
                text: 'KW'
            });
            let kwHeaderCell = new St.Bin({
                style_class: 'custom-cal-kw-heading-cell',
                x_align: St.Align.MIDDLE,
                y_align: St.Align.MIDDLE,
                child: kwHeader
            });
            this._table.add(kwHeaderCell, { row: 0, col: 0, x_fill: true, y_fill: true });
        }

        let iter = new Date(this._selectedDate);
        iter.setSeconds(0);
        iter.setHours(12);
        for (let i = 0; i < 7; i++) {
            let customDayAbbrev = _getCalendarDayAbbreviation(iter.getDay());
            let label = new St.Label({
                style_class: 'custom-cal-weekday-heading',
                text: customDayAbbrev
            });
            let weekdayCell = new St.Bin({
                style_class: 'custom-cal-weekday-heading-cell',
                x_align: St.Align.MIDDLE,
                y_align: St.Align.MIDDLE,
                child: label
            });
            this._table.add(weekdayCell, {
                row: 0,
                col: offsetCols + (7 + iter.getDay() - this._weekStart) % 7,
                x_fill: true,
                y_fill: true
            });
            this._weekdayLabels.push(weekdayCell);
            iter.setTime(iter.getTime() + MSECS_IN_DAY);
        }

        for (let r = 0; r < 6; r++) {
            if (this.show_week_numbers) {
                let wkLabel = new St.Label({
                    text: '',
                    style_class: 'custom-cal-week-number'
                });
                let wkCell = new St.Bin({
                    style_class: 'custom-cal-week-number-cell',
                    x_align: St.Align.MIDDLE,
                    y_align: St.Align.MIDDLE,
                    child: wkLabel
                });
                this._table.add(wkCell, { row: r + 1, col: 0, x_fill: true, y_fill: true });
                this._weekLabels.push(wkLabel);
                this._weekCells.push(wkCell);
            } else {
                this._weekLabels.push(null);
                this._weekCells.push(null);
            }

            for (let c = 0; c < 7; c++) {
                let cell = new Cinnamon.Stack({ style_class: 'custom-cal-day-cell' });
                let button = new St.Button({
                    label: '',
                    style_class: 'custom-cal-day-btn'
                });

                let dotRow = new St.BoxLayout({
                    style_class: 'custom-cal-dot-row',
                    vertical: false,
                    reactive: false,
                    visible: false,
                    x_align: Clutter.ActorAlign.CENTER,
                    y_align: Clutter.ActorAlign.END
                });

                let dots = [];
                for (let d = 0; d < MAX_DOTS; d++) {
                    let dot = new St.Bin({
                        style_class: 'custom-cal-event-dot',
                        reactive: false,
                        visible: false,
                        width: 5,
                        height: 5
                    });
                    dotRow.add_actor(dot);
                    dots.push(dot);
                }

                cell.add_actor(button);
                cell.add_actor(dotRow);

                let slot = {
                    cell: cell,
                    button: button,
                    dotRow: dotRow,
                    dots: dots,
                    dateTime: 0,
                    labelText: '',
                    btnStyle: 'custom-cal-day-btn',
                    inlineStyle: '',
                    dotsKey: ''
                };

                button.connect('clicked', Lang.bind(this, function () {
                    if (slot.dateTime) {
                        this.setDate(new Date(slot.dateTime), false);
                    }
                }));

                this._table.add(cell, { row: r + 1, col: offsetCols + c });
                this._daySlots.push(slot);
            }
        }

        this._applyCellDimensions();
    }

    _onScroll(actor, event) {
        switch (event.get_scroll_direction()) {
        case Clutter.ScrollDirection.UP:
        case Clutter.ScrollDirection.LEFT:
            this._onPrevMonthButtonClicked();
            break;
        case Clutter.ScrollDirection.DOWN:
        case Clutter.ScrollDirection.RIGHT:
            this._onNextMonthButtonClicked();
            break;
        }
    }

    _applyDateBrowseAction(yearChange, monthChange) {
        let oldDate = this._selectedDate;
        let newMonth = oldDate.getMonth() + monthChange;

        if (newMonth > 11) {
            yearChange += 1;
            newMonth = 0;
        } else if (newMonth < 0) {
            yearChange -= 1;
            newMonth = 11;
        }
        let newYear = oldDate.getFullYear() + yearChange;
        let daysInMonth = 32 - new Date(newYear, newMonth, 32).getDate();
        let newDayOfMonth = Math.min(oldDate.getDate(), daysInMonth);

        let newDate = new Date(newYear, newMonth, newDayOfMonth, 12, 0, 0);
        this.queue_set_date(newDate);
    }

    _onPrevYearButtonClicked() { this._applyDateBrowseAction(-1, 0); }
    _onNextYearButtonClicked() { this._applyDateBrowseAction(+1, 0); }
    _onPrevMonthButtonClicked() { this._applyDateBrowseAction(0, -1); }
    _onNextMonthButtonClicked() { this._applyDateBrowseAction(0, +1); }

    _update() {
        let monthText = this._selectedDate.toLocaleFormat('%OB').capitalize();
        let yearText = this._selectedDate.toLocaleFormat('%Y');
        let weekFooter = 'KW ' + this._selectedDate.toLocaleFormat('%V');

        if (this._monthLabel.text !== monthText) this._monthLabel.text = monthText;
        if (this._yearLabel.text !== yearText) this._yearLabel.text = yearText;
        if (this._footerWeekLabel.text !== weekFooter) this._footerWeekLabel.text = weekFooter;

        let beginDate = new Date(this._selectedDate.getFullYear(), this._selectedDate.getMonth(), 1, 12, 0, 0);
        let daysToWeekStart = (7 + beginDate.getDay() - this._weekStart) % 7;
        beginDate.setTime(beginDate.getTime() - daysToWeekStart * MSECS_IN_DAY);

        let iter = new Date(beginDate);
        let todayDate = new Date();
        let showDots = this.events_manager.is_active();
        let pal = this._palette;
        let fallbackDot = pal ? pal.accentSolid : '#4E9A3F';

        for (let idx = 0; idx < 42; idx++) {
            let slot = this._daySlots[idx];
            let isToday = _sameDay(iter, todayDate);
            let isSelected = _sameDay(this._selectedDate, iter);
            let isOtherMonth = iter.getMonth() != this._selectedDate.getMonth();
            let isWeekend = !_isWorkDay(iter);

            slot.dateTime = iter.getTime();

            let labelText = iter.getDate().toString();
            if (slot.labelText !== labelText) {
                slot.labelText = labelText;
                slot.button.set_label(labelText);
            }

            let btnStyle = 'custom-cal-day-btn';
            let radiusCss = (pal && pal.buttonRadius) ? ('border-radius: ' + pal.buttonRadius + '; ') : '';
            let inlineStyle = radiusCss;
            if (isSelected) {
                btnStyle += isToday ? ' custom-cal-day-today-selected' : ' custom-cal-day-selected';
                if (pal) {
                    inlineStyle = radiusCss + 'background-color: ' + pal.accentSolid + '; color: ' + pal.accentTextOnSolid + ';';
                }
            } else if (isToday) {
                btnStyle += ' custom-cal-day-today';
                if (pal) {
                    inlineStyle = radiusCss + 'background-color: ' + pal.accentSoftBg + '; color: ' + pal.accentReadableText + ';';
                }
            } else if (isOtherMonth) {
                btnStyle += ' custom-cal-day-other-month';
            } else if (isWeekend) {
                btnStyle += ' custom-cal-day-weekend';
            }

            if (slot.btnStyle !== btnStyle) {
                slot.btnStyle = btnStyle;
                slot.button.set_style_class_name(btnStyle);
            }
            if (slot.inlineStyle !== inlineStyle) {
                slot.inlineStyle = inlineStyle;
                slot.button.set_style(inlineStyle);
            }

            // Pooled 5x5 event dots (dirty-checked, zero actor creation)
            let color_set = showDots ? this.events_manager.get_colors_for_date(iter) : null;
            let count = (color_set && color_set.length > 0) ? Math.min(color_set.length, MAX_DOTS) : 0;
            let dotColors = [];
            for (let d = 0; d < count; d++) {
                dotColors.push(
                    isSelected
                        ? (pal ? pal.accentTextOnSolid : 'rgba(255, 255, 255, 0.92)')
                        : (color_set[d] || fallbackDot)
                );
            }
            let dotsKey = dotColors.join('|');
            if (slot.dotsKey !== dotsKey) {
                slot.dotsKey = dotsKey;
                slot.dotRow.visible = count > 0;
                for (let d = 0; d < MAX_DOTS; d++) {
                    let dot = slot.dots[d];
                    if (d < count) {
                        dot.set_style('background-color: ' + dotColors[d] + '; width: 5px; height: 5px; border-radius: 3px;');
                        dot.visible = true;
                    } else {
                        dot.visible = false;
                    }
                }
            }

            if (this.show_week_numbers && iter.getDay() == 4) {
                let rowIdx = Math.floor(idx / 7);
                let wkLabel = this._weekLabels[rowIdx];
                if (wkLabel) {
                    let wkText = iter.toLocaleFormat('%V');
                    if (wkLabel.text !== wkText) {
                        wkLabel.text = wkText;
                    }
                }
            }

            iter.setTime(iter.getTime() + MSECS_IN_DAY);
        }
    }
};

Signals.addSignalMethods(Calendar.prototype);
