#!/usr/bin/python3
"""
Unlocks vertical scrolling in Cinnamon's xlet-settings.py dialog (Linux Mint 22.3+).
Fixes the upstream xlet-settings.py issue where Gtk.ScrolledWindow remains at
PolicyType.NEVER and prevents scrolling when switching tabs or resizing the window.
"""

import gi
gi.require_version("Gtk", "3.0")
from gi.repository import Gtk, Gdk, GLib

try:
    from xapp.SettingsWidgets import SettingsWidget
except ImportError:
    from SettingsWidgets import SettingsWidget


class ScrollEnabler(SettingsWidget):
    def __init__(self, info, key, settings):
        super().__init__()
        self._applied = False
        self.set_no_show_all(True)
        self.hide()
        GLib.idle_add(self._apply_scroll_fix)

    def _apply_scroll_fix(self):
        if self._applied:
            return False
        try:
            # Hide the dummy ListBoxRow / ListBox / VBox wrapper created by SettingsSection.add_row()
            row = self.get_parent()
            if row is not None:
                list_box = row.get_parent()
                if list_box is not None:
                    vbox = list_box.get_parent()
                    if vbox is not None and isinstance(vbox, Gtk.Box):
                        vbox.set_no_show_all(True)
                        vbox.hide()
                    list_box.set_no_show_all(True)
                    list_box.hide()
                row.set_no_show_all(True)
                row.hide()

            scw = None
            page_stack = None
            win = None
            node = self.get_parent()
            while node is not None:
                if isinstance(node, Gtk.Stack):
                    try:
                        node.set_vhomogeneous(False)
                    except Exception:
                        pass
                    if page_stack is None:
                        page_stack = node
                elif isinstance(node, Gtk.ScrolledWindow) and scw is None:
                    scw = node
                elif isinstance(node, Gtk.Window) and win is None:
                    win = node
                node = node.get_parent()

            if scw is not None:
                scw.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
                if hasattr(scw, "set_propagate_natural_height"):
                    scw.set_propagate_natural_height(False)
                if page_stack is not None:
                    def _on_tab_changed(_stack, _pspec):
                        try:
                            vadj = scw.get_vadjustment()
                            if vadj is not None:
                                vadj.set_value(vadj.get_lower())
                        except Exception:
                            pass
                    page_stack.connect("notify::visible-child", _on_tab_changed)

            if win is not None:
                try:
                    win.set_resizable(True)
                    max_h = 680
                    gdk_win = win.get_window()
                    if gdk_win is not None:
                        display = Gdk.Display.get_default()
                        if display is not None:
                            monitor = display.get_monitor_at_window(gdk_win)
                            if monitor is not None:
                                work_h = monitor.get_workarea().height
                                if work_h > 300:
                                    max_h = min(680, work_h - 100)
                    alloc = win.get_allocation()
                    if alloc.height > max_h or alloc.height < 420:
                        win.resize(max(780, min(900, alloc.width or 800)), max(560, max_h))
                except Exception:
                    pass

            self._applied = True
        except Exception:
            pass
        return False
