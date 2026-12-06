/* Electric Feel — gethomepage Telemetry Script (config/custom.js)
 * Dynamic Thermal Scale (0-100°C), Load/Storage Thresholds, T+ Uptime & HUD Legend */
(function () {
  function detectMetric(res, text, labelTexts) {
    const svg = res.querySelector('svg.resource-icon');
    const vb = svg ? (svg.getAttribute('viewBox') || '').trim() : '';

    // 1. Deterministic icon signature detection (language & label independent)
    if (vb === '0 0 512 512') return 'up';
    if (vb === '0 0 256 512') return 'temp';
    if (vb === '0 0 640 512') return 'mem';
    if (vb === '0 0 24 24' && svg) {
      if (svg.querySelector('rect[x="9"][y="9"]')) return 'cpu';
      if (svg.querySelector('line[x1="22"][y1="12"]')) return 'disk';
    }

    // 2. Fallback text heuristics (covers custom icons & older gethomepage builds)
    if (labelTexts.some((t) => /^(UP|CZAS)$/i.test(t)) || /\b(UP|CZAS)\b/i.test(text)) {
      return 'up';
    }
    if (/TEMP/i.test(text) || /st\.\s*C|°[CF]/i.test(text)) {
      return 'temp';
    }
    if (/\b(CPU|PROCESOR)\b/i.test(text)) {
      return 'cpu';
    }
    const container = res.closest('.widget-container');
    const siblingCount = container ? container.querySelectorAll('.information-widget-resource').length : 0;
    const containerLabel = (container?.textContent || '').toUpperCase();
    if (siblingCount === 1 || /SSD|HDD|NVME|DISK|DATA|BACKUP|IRONWOLF|MOUNT|\//i.test(containerLabel) || /\b(TB|TiB)\b/i.test(text)) {
      return 'disk';
    }
    return 'mem';
  }

  function applyEfTelemetry() {
    const containers = document.querySelectorAll('#widgets-wrap > .widget-container');
    containers.forEach((container) => {
      let maxAlert = '';
      const resources = container.querySelectorAll('.information-widget-resource');

      resources.forEach((res) => {
        const text = (res.textContent || '').replace(/\s+/g, ' ').trim();
        const labelNodes = Array.from(res.querySelectorAll('div, span')).filter((el) => el.children.length === 0);
        const labelTexts = labelNodes.map((el) => (el.textContent || '').trim()).filter(Boolean);
        const barFill = res.querySelector('.resource-usage > div');
        const metric = detectMetric(res, text, labelTexts);

        if (res.dataset.efMetric !== metric) {
          res.dataset.efMetric = metric;
        }

        // 1. Format Uptime in T+ elapsed format (supports div.resource-value & span)
        if (metric === 'up') {
          if (res.dataset.efLevel !== 'ok') res.dataset.efLevel = 'ok';
          const valueNode = res.querySelector('.resource-value') || labelNodes[0];
          if (valueNode) {
            const raw = (valueNode.textContent || '').trim();
            if (raw && !raw.startsWith('T+') && /^\d+[dhmg]/i.test(raw)) {
              const formatted = 'T+' + raw.replace(/(\d+)d(?=\d)/i, '$1d,').replace(/g\b/gi, 'h');
              if (valueNode.textContent !== formatted) {
                valueNode.textContent = formatted;
              }
            }
          }
          return;
        }

        // 2. CPU Temperature: fix 100% bar lock (si.cpuTemperature().max == main) using 0-100°C scale
        if (metric === 'temp') {
          const m = text.match(/(\d+(?:[.,]\d+)?)/);
          let level = 'ok';
          if (m) {
            let tempC = parseFloat(m[1].replace(',', '.'));
            if (!Number.isNaN(tempC)) {
              if (/°F/i.test(text)) {
                tempC = ((tempC - 32) * 5) / 9;
              }
              const pct = Math.min(100, Math.max(5, Math.round(tempC)));
              if (barFill) {
                const targetW = pct + '%';
                if (barFill.style.width !== targetW) {
                  barFill.style.width = targetW;
                }
              }
              if (tempC >= 82) {
                level = 'crit';
              } else if (tempC >= 70) {
                level = 'warn';
              } else if (tempC >= 55) {
                level = 'warm';
              }
            }
          }
          if (res.dataset.efLevel !== level) res.dataset.efLevel = level;
          if (level === 'crit') maxAlert = 'crit';
          else if (level === 'warn' && maxAlert !== 'crit') maxAlert = 'warn';
          return;
        }

        // 3. CPU / RAM / Disk dynamic load & storage thresholds
        let level = 'ok';
        if (barFill) {
          const w = parseFloat(barFill.style.width);
          if (!Number.isNaN(w)) {
            if (w >= 90) {
              level = 'crit';
            } else if (w >= 80) {
              level = 'warn';
            } else if (w >= 65) {
              level = 'warm';
            }
          }
        }
        if (res.dataset.efLevel !== level) res.dataset.efLevel = level;
        if (level === 'crit') maxAlert = 'crit';
        else if (level === 'warn' && maxAlert !== 'crit') maxAlert = 'warn';
      });

      if (maxAlert) {
        if (container.dataset.efAlert !== maxAlert) container.dataset.efAlert = maxAlert;
      } else if (container.dataset.efAlert) {
        delete container.dataset.efAlert;
      }
    });
  }

  function injectHudLegend() {
    if (document.getElementById('ef-hud-legend')) return;
    const footer = document.getElementById('footer');
    if (!footer || !footer.parentNode) return;

    const legend = document.createElement('details');
    legend.id = 'ef-hud-legend';
    legend.innerHTML = `
      <summary class="ef-legend-title">
        <span class="ef-legend-badge" aria-hidden="true"></span>
        <span class="ef-legend-caret" aria-hidden="true"></span>
        <span class="ef-legend-label">HUD.LEGEND</span>
      </summary>
      <div class="ef-legend-grid">
        <div class="ef-legend-group">
          <span class="ef-legend-cat">THERMAL / LOAD:</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#12e064"></i>&lt;55°C / &lt;65% NOMINAL</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#c8d65a"></i>55–69°C / 65–79% WARM</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#e09a4b"></i>70–81°C / 80–89% WARN</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#f05252"></i>&ge;82°C / &ge;90% CRIT</span>
        </div>
        <div class="ef-legend-group">
          <span class="ef-legend-cat">TELEMETRY:</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#4f8ef7"></i>CPU</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#d95cc6"></i>RAM</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#c8d65a"></i>STORAGE</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#2ce86e"></i>HEALTHY / UP</span>
          <span class="ef-chip"><i class="ef-dot" style="background-color:#5a72f2"></i>HUD ACCENT</span>
        </div>
      </div>
    `;
    footer.parentNode.insertBefore(legend, footer);
  }

  let scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      applyEfTelemetry();
      injectHudLegend();
    });
  }

  const obs = new MutationObserver(scheduleApply);
  if (document.body) {
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['style'],
    });
    applyEfTelemetry();
    injectHudLegend();
    setInterval(applyEfTelemetry, 2000);
  }
})();
