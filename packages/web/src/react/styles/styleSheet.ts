/**
 * Style sheet of the built-in player, themed through `--apui-*` custom properties.
 */
export const playerStyleSheet: string = `
.apui-root {
  --apui-accent: #3ea6ff;
  --apui-foreground: #f4f4f5;
  --apui-muted: #a1a1aa;
  --apui-track: rgba(255, 255, 255, 0.22);
  --apui-hover: rgba(255, 255, 255, 0.12);
  --apui-bar: #17181c;
  --apui-invalid: #ff8a8a;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px 6px;
  border-radius: 12px;
  background: var(--apui-bar);
  color: var(--apui-foreground);
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  container-type: inline-size;
  outline: none;
}
.apui-root:focus-visible { box-shadow: inset 0 0 0 2px var(--apui-accent); }

.apui-row { display: flex; align-items: center; gap: 10px; min-height: 44px; }

.apui-button {
  width: 40px; height: 40px; flex: none; border: none; border-radius: 50%;
  display: grid; place-items: center; padding: 0;
  background: transparent; color: inherit; cursor: pointer;
}
.apui-button:hover:not(:disabled) { background: var(--apui-hover); }
.apui-button:focus-visible { outline: 2px solid var(--apui-accent); outline-offset: 1px; }
.apui-button:disabled { opacity: 0.4; cursor: default; }

.apui-time {
  flex: none; min-width: 3.2em; text-align: center;
  font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums;
  color: var(--apui-muted);
}

.apui-seek, .apui-speed-slider {
  -webkit-appearance: none; appearance: none;
  height: 20px; margin: 0; background: transparent; cursor: pointer;
}
.apui-seek { flex: 1 1 auto; min-width: 80px; }
.apui-seek:disabled, .apui-speed-slider:disabled { cursor: default; opacity: 0.4; }
.apui-seek:focus-visible, .apui-speed-slider:focus-visible { outline: 2px solid var(--apui-accent); outline-offset: 2px; border-radius: 4px; }
.apui-seek::-webkit-slider-runnable-track {
  height: 4px; border-radius: 2px;
  background: linear-gradient(to right, var(--apui-accent) var(--apui-progress, 0%), var(--apui-track) var(--apui-progress, 0%));
}
.apui-seek::-moz-range-track { height: 4px; border-radius: 2px; background: var(--apui-track); }
.apui-seek::-moz-range-progress { height: 4px; border-radius: 2px; background: var(--apui-accent); }
.apui-speed-slider::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: var(--apui-track); }
.apui-speed-slider::-moz-range-track { height: 4px; border-radius: 2px; background: var(--apui-track); }
.apui-seek::-webkit-slider-thumb, .apui-speed-slider::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 14px; height: 14px; margin-top: -5px; border: none; border-radius: 50%; background: var(--apui-foreground);
}
.apui-seek::-moz-range-thumb, .apui-speed-slider::-moz-range-thumb {
  width: 14px; height: 14px; border: none; border-radius: 50%; background: var(--apui-foreground);
}

.apui-speed { flex: none; display: flex; align-items: center; gap: 8px; }
.apui-speed-slider { width: 140px; }
.apui-speed-value {
  min-width: 3.4em; text-align: right;
  font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums;
}

.apui-status { margin: 0 0 0 50px; min-height: 16px; font-size: 12px; line-height: 16px; color: var(--apui-muted); }
.apui-status[data-failed="true"] { color: var(--apui-invalid); }

@container (max-width: 420px) {
  .apui-row { flex-wrap: wrap; row-gap: 4px; }
  .apui-seek { order: 10; flex-basis: 100%; }
  .apui-speed { margin-left: auto; }
  .apui-status { margin-left: 0; }
}
`;
