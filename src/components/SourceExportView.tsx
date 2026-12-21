import React, * as import_react from 'react';
import * as import_jsx_runtime from 'react/jsx-runtime';
import { Check, Copy, Download, FileCode2, FolderArchive, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { AppletSettings, ReleaseEntry } from '../types/calendar';
import { buildCustomAppletFiles, bumpSemver, createZipBlob, getExportZipFilename, triggerFileDownload } from '../utils/zipExport';

export interface SourceExportViewProps {
  settings: AppletSettings;
  releases: ReleaseEntry[];
  onUpdateSettings: (patch: Partial<AppletSettings>) => void;
  onAddRelease: (entry: ReleaseEntry) => void;
  onDeleteRelease: (index: number) => void;
}

export const SourceExportView: React.FC<SourceExportViewProps> = ({ settings, releases, onUpdateSettings, onAddRelease, onDeleteRelease }) => {
	const isDe = settings.locale === "de-DE";
	const files = import_react.useMemo(() => buildCustomAppletFiles(settings, releases), [settings, releases]);
	const [selectedFileName, setSelectedFileName] = import_react.useState("metadata.json");
	const [copiedFile, setCopiedFile] = import_react.useState<string | null>(null);
	const [releaseNote, setReleaseNote] = import_react.useState("");
	const activeFile = files.find((f) => f.name === selectedFileName) ?? files[0];
	const zipFilename = getExportZipFilename(settings);
	const handleDownloadZip = () => {
		triggerFileDownload(createZipBlob(settings.customUuid.trim() || "calendar-custom@meinapplet.org", files.map((f) => ({
			name: f.name,
			content: f.content
		}))), zipFilename);
	};
	const handleDownloadSingleFile = () => {
		const mime = activeFile.language === "svg" ? "image/svg+xml;charset=utf-8" : "text/plain;charset=utf-8";
		triggerFileDownload(new Blob([activeFile.content], { type: mime }), activeFile.name.split("/").pop() || activeFile.name);
	};
	const handleCopyFile = async () => {
		try {
			await navigator.clipboard.writeText(activeFile.content);
			setCopiedFile(activeFile.name);
			setTimeout(() => setCopiedFile(null), 1800);
		} catch {}
	};
	const handleBumpVersion = (part: "major" | "minor" | "patch") => {
		onUpdateSettings({ customVersion: bumpSemver(settings.customVersion || "1.0.0", part) });
	};
	const handleRecordRelease = (e: React.FormEvent) => {
		e.preventDefault();
		const note = releaseNote.trim();
		if (!note) return;
		const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		onAddRelease({
			version: (settings.customVersion || "1.0.0").trim().replace(/^v/i, ""),
			date: todayIso,
			notes: note
		});
		setReleaseNote("");
	};
	const lineCount = activeFile.content.split("\n").length;
	const byteSize = new Blob([activeFile.content]).size;
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col md:flex-row md:items-end justify-between gap-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					className: "font-display text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100",
					children: isDe ? "Eigenes Cinnamon-Applet & Versionierung" : "Custom Cinnamon Applet & Versioning"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
					className: "mt-1 text-sm text-neutral-500 dark:text-neutral-400",
					children: isDe ? `Version ${settings.customVersion || "1.0.1"} · Paketname ${zipFilename} · Inkl. Kompatibilitätsschutz für Cinnamon 5.x–6.6+` : `Version ${settings.customVersion || "1.0.1"} · Archive ${zipFilename} · Includes Cinnamon 5.x–6.6+ compatibility guards`
				})] }), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: handleDownloadZip,
					className: "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#4E9A3F] hover:bg-[#438736] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F]",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(FolderArchive, { className: "w-4 h-4" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? `v${settings.customVersion} (.zip) laden` : `Download v${settings.customVersion} (.zip)` })]
				})]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 space-y-6",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
							className: "font-display text-base font-semibold text-neutral-900 dark:text-neutral-100",
							children: isDe ? "Identität & Versionierung" : "Identity & Versioning"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
							className: "text-xs text-neutral-500 dark:text-neutral-400",
							children: [isDe ? "Zielpfad: ~/.local/share/cinnamon/applets/" : "Install path: ~/.local/share/cinnamon/applets/", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "font-mono text-neutral-800 dark:text-neutral-200",
								children: settings.customUuid || "calendar-custom@meinapplet.org"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "lg:col-span-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
									children: "UUID"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: settings.customUuid,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ customUuid: e.target.value }),
									placeholder: "calendar-custom@meinapplet.org",
									className: "w-full px-3 py-2 text-xs font-mono rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "lg:col-span-3",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
									children: isDe ? "Applet-Name" : "Applet Name"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: settings.customName,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ customName: e.target.value }),
									placeholder: "Mein Kalender-Applet",
									className: "w-full px-3 py-2 text-xs rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "lg:col-span-4",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
									children: isDe ? "Version (SemVer in metadata.json)" : "Version (SemVer in metadata.json)"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-1.5",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("input", {
											type: "text",
											value: settings.customVersion,
											onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ customVersion: e.target.value }),
											placeholder: "1.0.1",
											className: "w-24 px-3 py-2 text-xs font-mono tabular-nums rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => handleBumpVersion("patch"),
											className: "px-2.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer whitespace-nowrap",
											children: "+Patch"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => handleBumpVersion("minor"),
											className: "px-2.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer whitespace-nowrap",
											children: "+Minor"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("button", {
											type: "button",
											onClick: () => handleBumpVersion("major"),
											className: "px-2.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer whitespace-nowrap",
											children: "+Major"
										})
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "lg:col-span-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
									children: isDe ? "Symbol (Icon)" : "Icon"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: settings.customIcon,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ customIcon: e.target.value }),
									placeholder: "gnome-calendar",
									className: "w-full px-3 py-2 text-xs font-mono rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "sm:col-span-2 lg:col-span-12",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("label", {
									className: "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1",
									children: isDe ? "Beschreibung" : "Description"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: settings.customDescription,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => onUpdateSettings({ customDescription: e.target.value }),
									placeholder: "Eigenes Cinnamon-Kalender-Applet",
									className: "w-full px-3 py-2 text-xs rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								})]
							})
						]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pt-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(ShieldCheck, { className: "w-4 h-4 mt-0.5 text-[#3F8432] dark:text-[#78C966] shrink-0" }), /* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "text-sm font-medium text-neutral-900 dark:text-neutral-100",
								children: isDe ? "Cinnamon-Kompatibilitätsschutz (Empfohlen)" : "Cinnamon Compatibility Guards (Recommended)"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-2xl",
								children: isDe ? "Behebt den Import-Fehler „No JS module loginManager found in search path“, schützt vor fehlendem calendar-backend-Schlüssel, vergibt einen eindeutigen GTypeName für LatchedWidthBin und ergänzt Fallbacks für ältere Cinnamon-Versionen." : "Fixes \"No JS module loginManager found in search path\", guards missing calendar-backend schema keys, assigns a unique GTypeName to LatchedWidthBin, and adds fallbacks for Cinnamon 5.x–6.4."
							})] })]
						}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
							type: "button",
							role: "switch",
							"aria-checked": settings.cinnamonCompatMode,
							"aria-label": isDe ? "Cinnamon-Kompatibilitätsschutz" : "Cinnamon compatibility guards",
							onClick: () => onUpdateSettings({ cinnamonCompatMode: !settings.cinnamonCompatMode }),
							className: `relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E9A3F] ${settings.cinnamonCompatMode ? "bg-[#4E9A3F]" : "bg-neutral-300 dark:bg-neutral-700"}`,
							children: /* @__PURE__ */ import_jsx_runtime.jsx("span", { className: `inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150 ${settings.cinnamonCompatMode ? "translate-x-6" : "translate-x-1"}` })
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "pt-5 border-t border-neutral-200 dark:border-neutral-800 space-y-3",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("h4", {
									className: "font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100",
									children: isDe ? "Versionshistorie (CHANGELOG.md)" : "Release History (CHANGELOG.md)"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "text-xs text-neutral-500 dark:text-neutral-400 tabular-nums",
									children: [
										releases.length,
										" ",
										isDe ? "Einträge" : "entries"
									]
								})]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("form", {
								onSubmit: handleRecordRelease,
								className: "flex flex-col sm:flex-row gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
									type: "text",
									value: releaseNote,
									onChange: (e: React.ChangeEvent<HTMLInputElement>) => setReleaseNote(e.target.value),
									placeholder: isDe ? `Änderungsnotiz für v${settings.customVersion} erfassen...` : `Add changelog entry for v${settings.customVersion}...`,
									className: "flex-1 px-3 py-2 text-xs rounded-lg bg-neutral-50 dark:bg-[#16181B] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#4E9A3F]"
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
									type: "submit",
									className: "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? `Eintrag für v${settings.customVersion}` : `Log v${settings.customVersion}` })]
								})]
							}),
							releases.length > 0 && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
								className: "divide-y divide-neutral-100 dark:divide-neutral-800",
								children: releases.map((rel, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "py-2.5 flex items-start justify-between gap-3 text-xs",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "font-mono font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums",
												children: ["v", rel.version]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-neutral-400 dark:text-neutral-500 mx-2 tabular-nums",
												children: ["· ", rel.date]
											}),
											/* @__PURE__ */ import_jsx_runtime.jsx("span", {
												className: "text-neutral-600 dark:text-neutral-300",
												children: rel.notes
											})
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
										type: "button",
										onClick: () => onDeleteRelease(idx),
										"aria-label": isDe ? "Eintrag entfernen" : "Remove entry",
										className: "p-1 rounded text-neutral-400 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer shrink-0",
										children: /* @__PURE__ */ import_jsx_runtime.jsx(Trash2, { className: "w-3.5 h-3.5" })
									})]
								}, `${rel.version}-${rel.date}-${idx}`))
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("section", {
				className: "bg-white dark:bg-[#1E2126] border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-3 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 p-3 flex flex-col gap-1 max-h-[580px] overflow-y-auto",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "px-2.5 py-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400",
						children: isDe ? `Enthaltene Applet-Dateien (${files.length})` : `Included Applet Files (${files.length})`
					}), files.map((file) => {
						const selected = file.name === activeFile.name;
						return /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => setSelectedFileName(file.name),
							className: `w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${selected ? "bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-neutral-100" : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-white/4"}`,
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
									className: "inline-flex items-center gap-2 font-mono text-xs font-medium truncate",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(FileCode2, { className: "w-3.5 h-3.5 shrink-0 text-neutral-400" }), file.name]
								}), file.customized && /* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-[11px] font-medium text-[#36752A] dark:text-[#82D470] shrink-0",
									children: isDe ? "Angepasst" : "Edited"
								})]
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "mt-1 text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-snug",
								children: file.description
							})]
						}, file.name);
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "lg:col-span-9 flex flex-col min-w-0",
					children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "font-mono text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate",
								children: [
									settings.customUuid || "calendar-custom@meinapplet.org",
									"/",
									activeFile.name
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
								className: "mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums",
								children: [
									lineCount,
									" ",
									isDe ? "Zeilen" : "lines",
									" · ",
									(byteSize / 1024).toFixed(1),
									" KB",
									activeFile.customized ? isDe ? ` · v${settings.customVersion} angepasst` : ` · v${settings.customVersion} customized` : isDe ? " · Originaldatei aus linuxmint/cinnamon" : " · Upstream file from linuxmint/cinnamon"
								]
							})]
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("button", {
								type: "button",
								onClick: handleCopyFile,
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer",
								children: copiedFile === activeFile.name ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Check, { className: "w-3.5 h-3.5 text-[#4E9A3F]" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Kopiert" : "Copied" })] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ import_jsx_runtime.jsx(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Kopieren" : "Copy" })] })
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: handleDownloadSingleFile,
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isDe ? "Datei laden" : "Download file" })]
							})]
						})]
					}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "overflow-auto max-h-[520px] bg-[#FAFBFB] dark:bg-[#141619] p-4",
						children: /* @__PURE__ */ import_jsx_runtime.jsx("pre", {
							className: "font-mono text-xs leading-relaxed text-neutral-800 dark:text-neutral-200 whitespace-pre",
							children: activeFile.content
						})
					})]
				})]
			})
		]
	});
};
