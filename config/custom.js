/* KSP2 Flight HUD — Dynamic Thermal Scale (0-100°C), Thresholds, T+ Uptime & HUD Color Legend */
(function () {
  function applyKspTelemetry() {
    const resources = document.querySelectorAll('#information-widgets .information-widget-resource');
    resources.forEach((res) => {
      const text = (res.textContent || '').replace(/\s+/g, ' ').trim();
      const barFill = res.querySelector('.resource-usage > div');

      // 1. Format Uptime in KSP2 T+ style (spans have no whitespace between "19d19h" and "UP")
      const spanTexts = Array.from(res.querySelectorAll('span')).map((s) => (s.textContent || '').trim());
      if (spanTexts.some((t) => /^(UP|CZAS)$/i.test(t)) || /(?:\b|\d[hg])(UP|CZAS)\b/i.test(text)) {
        res.dataset.kspMetric = 'up';
        res.dataset.kspLevel = 'ok';
        res.querySelectorAll('span').forEach((sp) => {
          const t = (sp.textContent || '').trim();
          if (/^\d+d\d+[hg]$/i.test(t) && !t.startsWith('T+')) {
            sp.textContent = 'T+' + t.replace(/d/i, 'd,').replace(/g$/i, 'h');
          }
        });
        return;
      }

      // 2. CPU Temperature: fix 100% bug (si.cpuTemperature().max == main) using 0-100°C scale
      if (/TEMP/i.test(text) || /st\.\s*C|°C/i.test(text)) {
        res.dataset.kspMetric = 'temp';
        const m = text.match(/(\d+(?:[.,]\d+)?)/);
        if (m) {
          const temp = parseFloat(m[1].replace(',', '.'));
          if (!Number.isNaN(temp)) {
            const pct = Math.min(100, Math.max(5, Math.round(temp)));
            if (barFill) {
              barFill.style.width = pct + '%';
            }
            if (temp >= 82) {
              res.dataset.kspLevel = 'crit';
            } else if (temp >= 70) {
              res.dataset.kspLevel = 'warn';
            } else if (temp >= 55) {
              res.dataset.kspLevel = 'warm';
            } else {
              res.dataset.kspLevel = 'ok';
            }
          }
        }
        return;
      }

      // 3. Identify CPU / RAM / Disk metrics & apply KSP2 bar thresholds
      const containerLabel = (res.closest('.widget-container')?.textContent || '').toUpperCase();
      if (/\b(CPU|PROCESOR)\b/i.test(text)) {
        res.dataset.kspMetric = 'cpu';
      } else if (/IRONWOLF|BACKUP|SSD/i.test(containerLabel) || /\bTB\b/i.test(text)) {
        res.dataset.kspMetric = 'disk';
      } else {
        res.dataset.kspMetric = 'mem';
      }

      if (barFill) {
        const w = parseFloat(barFill.style.width);
        if (!Number.isNaN(w)) {
          if (w >= 90) {
            res.dataset.kspLevel = 'crit';
          } else if (w >= 80) {
            res.dataset.kspLevel = 'warn';
          } else if (w >= 65) {
            res.dataset.kspLevel = 'warm';
          } else {
            res.dataset.kspLevel = 'ok';
          }
        }
      }
    });
  }

  function injectHudLegend() {
    if (document.getElementById('ksp2-hud-legend')) return;
    const footer = document.getElementById('footer');
    if (!footer || !footer.parentNode) return;

    const legend = document.createElement('details');
    legend.id = 'ksp2-hud-legend';
    legend.innerHTML = `
      <summary class="ksp-legend-title"><span class="ksp-legend-caret" aria-hidden="true"></span><span>HUD.LEGEND</span></summary>
      <div class="ksp-legend-grid">
        <div class="ksp-legend-group">
          <span class="ksp-legend-cat">THERMAL / LOAD:</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#12e064"></i>&lt;55°C / &lt;65% NOMINAL</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#c8d65a"></i>55–69°C / 65–79% WARM</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#e09a4b"></i>70–81°C / 80–89% WARN</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#f05252"></i>&ge;82°C / &ge;90% CRIT</span>
        </div>
        <div class="ksp-legend-group">
          <span class="ksp-legend-cat">NAVBALL:</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#4f8ef7"></i>CPU</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#d95cc6"></i>RAM</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#c8d65a"></i>STORAGE</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#2ce86e"></i>HEALTHY / UP</span>
          <span class="ksp-chip"><i class="ksp-dot" style="background-color:#5a72f2"></i>HUD ACCENT</span>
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
      applyKspTelemetry();
      injectHudLegend();
    });
  }

  const obs = new MutationObserver(scheduleApply);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style'] });
    applyKspTelemetry();
    injectHudLegend();
    setInterval(applyKspTelemetry, 2000);
  }
})();
