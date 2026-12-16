document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'econet_history';

    // DOM References
    const form = document.getElementById('calculator-form');
    const targetInput = document.getElementById('target-name');
    const ulkoInput = document.getElementById('ulko');
    const tuloInput = document.getElementById('tulo');
    const poistoInput = document.getElementById('poisto');
    const jateInput = document.getElementById('jate');
    const flowTuloInput = document.getElementById('flow-tulo');
    const flowPoistoInput = document.getElementById('flow-poisto');
    const useLiquidCheckbox = document.getElementById('use-liquid');
    const liquidInputs = document.getElementById('liquid-inputs');
    const gt40Input = document.getElementById('gt40');
    const gt41Input = document.getElementById('gt41');
    const gt42Input = document.getElementById('gt42');
    const flowLiquidInput = document.getElementById('flow-liquid');
    const egPctInput = document.getElementById('eg-pct');

    const flowRatioHint = document.getElementById('flow-ratio-hint');
    const glycolHint = document.getElementById('glycol-hint');
    const formError = document.getElementById('form-error');

    const tuloResultEl = document.getElementById('tulo-result');
    const tuloBarEl = document.getElementById('tulo-bar');
    const tuloStatusEl = document.getElementById('tulo-status');
    const poistoResultEl = document.getElementById('poisto-result');
    const poistoPercentUnitEl = document.getElementById('poisto-percent-unit');
    const poistoBarEl = document.getElementById('poisto-bar');
    const poistoStatusEl = document.getElementById('poisto-status');

    const schematicViewport = document.getElementById('schematic-viewport');
    const schematicTargetLabel = document.getElementById('schematic-target-label');

    const powerSection = document.getElementById('power-section');
    const tuloTehoContainer = document.getElementById('tulo-teho-container');
    const poistoTehoContainer = document.getElementById('poisto-teho-container');
    const ulkoinenTehoContainer = document.getElementById('ulkoinen-teho-container');
    const actionBar = document.getElementById('result-container');

    const btnSave = document.getElementById('btn-save');
    const btnPdf = document.getElementById('btn-pdf');
    const btnEmail = document.getElementById('btn-email');
    const btnCopy = document.getElementById('btn-copy');
    const btnSample = document.getElementById('btn-sample');
    const btnReset = document.getElementById('btn-reset');
    const btnHistory = document.getElementById('btn-history');
    const historyCountEl = document.getElementById('history-count');

    const historyModal = document.getElementById('history-modal');
    const historyBackdrop = document.getElementById('history-backdrop');
    const btnCloseHistory = document.getElementById('btn-close-history');
    const historyList = document.getElementById('history-list');
    const btnClearHistory = document.getElementById('btn-clear-history');
    const btnExportCsv = document.getElementById('btn-export-csv');
    const toastContainer = document.getElementById('toast-container');

    const workspace = document.getElementById('workspace');
    const mobileTabButtons = document.querySelectorAll('.mobile-tab[data-tab]');

    let currentLang = 'fi';
    let latestRecord = null;
    let clearConfirmTimer = null;

    // Translations
    const translations = {
        fi: {
            title: 'ECONET',
            subtitle: 'Lämpötilahyötysuhteen laskin',
            tab_inputs: 'Mittaukset',
            tab_results: 'Tulokset & kaavio',
            params_heading: 'Mittausparametrit',
            params_meta: 'TE-anturit & virtaamat',
            air_section: 'Ilmapuolen mittaukset',
            target_name: 'Kohteen / Projektin nimi',
            target_placeholder: 'esim. As Oy Esimerkki',
            ulko: 'Ulkoilman lämpötila (°C)',
            tulo: 'Tuloilman lämpötila LTO jälkeen (°C)',
            poisto: 'Poistoilman lämpötila (°C)',
            jate: 'Jäteilman lämpötila (°C)',
            flowtulo: 'Tuloilmavirta',
            flowpoisto: 'Poistoilmavirta',
            opt1: 'Valinn.',
            opt2: 'Valinn.',
            opt3: 'Valinnainen',
            opt4: 'Valinn.',
            opt5: 'Valinn.',
            liquid_q: 'Lisätäänkö järjestelmään ulkoista energiaa?',
            liquid_sub: 'Aktivoi nestepiirin TE40/TE41/TE42-mittaukset',
            gt40: 'Nestelämpötila tuloilmapatteri meno TE40 (°C)',
            gt41: 'Nestelämpötila tuloilmapatteri paluu TE41 (°C)',
            gt42: 'Nestelämpötila poistoilmapatteri paluu TE42 (°C)',
            liquid_flow: 'Nestevirta',
            eg_pct: 'EG pitoisuus',
            submit: 'Laske Hyötysuhde',
            res1: 'Tuloilman hyötysuhde',
            res2: 'Poistoilman hyötysuhde',
            schematic_title: 'Järjestelmäkaavio & anturiarvot',
            tulo_patteri_otsikko: 'Tuloilmapatterin tehot',
            poisto_patteri_otsikko: 'Poistoilmapatterin tehot',
            res_ilma: 'Ilmapuoli',
            res_neste: 'Nestepuoli',
            ulkoinen_teho_otsikko: 'Ulkoisen energian teho',
            btn_sample: 'Esimerkki',
            btn_reset: 'Tyhjennä',
            btn_history: 'Historia',
            btn_save: 'Tallenna',
            btn_saved: 'Tallennettu',
            btn_pdf: 'Lataa PDF',
            btn_pdf_busy: 'Luodaan PDF...',
            btn_email: 'Sähköposti',
            btn_copy: 'Kopioi',
            history_title: 'Tallennushistoria',
            history_sub: 'Aiemmin tallennetut mittauspöytäkirjat',
            history_empty: 'Ei tallennettuja mittauksia vielä.',
            clear_history: 'Tyhjennä historia',
            clear_confirm: 'Vahvista tyhjennys?',
            export_csv: 'Lataa CSV',
            load_item: 'Avaa',
            delete_item: 'Poista',
            saved_toast: 'Mittaus tallennettu historiaan.',
            copied_toast: 'Raportti kopioitu leikepöydälle.',
            pdf_ready_toast: 'PDF-raportti ladattu.',
            pdf_error_toast: 'PDF-luonti epäonnistui.',
            err_required: 'Täytä pakolliset lämpötilat (TE00, TE10, TE20) kelvollisina numeroina.',
            err_liquid: 'Täytä nestepiirin lämpötilat (TE40, TE41, TE42).',
            err_equal_temp: 'Poistoilman ja ulkoilman lämpötila eivät voi olla samat.',
            err_equal_liquid: 'TE40 ja TE41 eivät voi olla samat ulkoisen energian laskennassa.',
            eff_good: '● Hyvä (≥67%)',
            eff_warn: '▲ Kohtalainen (50–67%)',
            eff_low: '✖ Matala (<50%)',
            bal_good: '● Tasapainossa',
            bal_warn: '▲ Poikkeama',
            bal_low: '✖ Suuri poikkeama',
            flow_ratio_label: 'Ilmavirtojen suhde r (tulo/poisto)',
            glycol_props: 'Glykoli: ρ =',
            target_prefix: 'Kohde',
            pdf_doc_subtitle: 'LTO-järjestelmän mittaus- ja hyötysuhderaportti',
            pdf_date: 'Aikaleima',
            pdf_mode: 'Laskentatapa',
            pdf_mode_liquid: 'Ulkoinen energia aktiivinen (TE40/TE41/TE42)',
            pdf_mode_std: 'Standardi ilmapuolen LTO',
            pdf_sec_schematic: '1. Prosessikaavio & anturiarvot',
            pdf_sec_params: '2. Mitatut parametrit',
            pdf_sec_results: '3. Laskennan tulokset & tehotasapaino',
            pdf_param_col: 'Parametri',
            pdf_val_col: 'Arvo',
            pdf_result_col: 'Suure',
            pdf_diag_title: 'Tehotasapainon arviointi',
            pdf_diag_balanced: 'Ilma- ja nestepuolen tehot vastaavat toisiaan hyvin (ero ≤ 15 %).',
            pdf_diag_warn: 'Ilma- ja nestepuolen tehojen välillä on kohtalainen poikkeama (15–30 %). Tarkista virtaamat ja anturit.',
            pdf_diag_low: 'Ilma- ja nestepuolen tehojen välillä on merkittävä poikkeama (> 30 %). Tarkista mittausarvot ja EG-pitoisuus.',
            pdf_diag_none: 'Tehotasapainon vertailu edellyttää sekä ilma- että nestevirtaaman syöttämistä.',
            pdf_footer_left: 'ECONET Laskin — Lämpötilahyötysuhde & energiaraportti',
            sensors: { s00: 'TE00', s10: 'TE10', s20: 'TE20', s21: 'TE21', s40: 'TE40', s41: 'TE41', s42: 'TE42' },
            diag_lbl: { j: 'Jäte', p: 'Poisto', t: 'Tulo', u: 'Ulko', pump: 'Lisäteho', meno: 'Meno', paluu: 'Paluu', tulo_h: 'Tulo hyötys.', poisto_h: 'Poisto hyötys.', ilma: 'Ilma', neste: 'Neste' }
        },
        en: {
            title: 'ECONET',
            subtitle: 'Temperature Efficiency Calculator',
            tab_inputs: 'Inputs',
            tab_results: 'Results & schematic',
            params_heading: 'Measurement Parameters',
            params_meta: 'TE sensors & flow rates',
            air_section: 'Air Side Measurements',
            target_name: 'Target / Project name',
            target_placeholder: 'e.g. Building A / AHU-01',
            ulko: 'Outdoor air temperature (°C)',
            tulo: 'Supply air temperature after HR (°C)',
            poisto: 'Extract air temperature (°C)',
            jate: 'Exhaust air temperature (°C)',
            flowtulo: 'Supply flow',
            flowpoisto: 'Extract flow',
            opt1: 'Opt.',
            opt2: 'Opt.',
            opt3: 'Optional',
            opt4: 'Opt.',
            opt5: 'Opt.',
            liquid_q: 'Is external energy added to the system?',
            liquid_sub: 'Enable TE40/TE41/TE42 liquid circuit sensors',
            gt40: 'Liquid temp supply coil flow TE40 (°C)',
            gt41: 'Liquid temp supply coil return TE41 (°C)',
            gt42: 'Liquid temp extract coil return TE42 (°C)',
            liquid_flow: 'Liquid flow',
            eg_pct: 'EG concentration',
            submit: 'Calculate Efficiency',
            res1: 'Supply air efficiency',
            res2: 'Extract air efficiency',
            schematic_title: 'System Schematic & Sensor Readings',
            tulo_patteri_otsikko: 'Supply coil powers',
            poisto_patteri_otsikko: 'Extract coil powers',
            res_ilma: 'Air side',
            res_neste: 'Liquid side',
            ulkoinen_teho_otsikko: 'External energy power',
            btn_sample: 'Sample',
            btn_reset: 'Reset',
            btn_history: 'History',
            btn_save: 'Save',
            btn_saved: 'Saved',
            btn_pdf: 'Download PDF',
            btn_pdf_busy: 'Creating PDF...',
            btn_email: 'Email',
            btn_copy: 'Copy',
            history_title: 'Save History',
            history_sub: 'Previously saved measurement reports',
            history_empty: 'No saved measurements yet.',
            clear_history: 'Clear History',
            clear_confirm: 'Confirm Clear?',
            export_csv: 'Download CSV',
            load_item: 'Load',
            delete_item: 'Delete',
            saved_toast: 'Measurement saved to history.',
            copied_toast: 'Report copied to clipboard.',
            pdf_ready_toast: 'PDF report downloaded.',
            pdf_error_toast: 'Failed to generate PDF.',
            err_required: 'Enter valid numbers for required temperatures (TE00, TE10, TE20).',
            err_liquid: 'Enter valid numbers for liquid temperatures (TE40, TE41, TE42).',
            err_equal_temp: 'Extract air and outdoor air temperatures cannot be equal.',
            err_equal_liquid: 'TE40 and TE41 cannot be equal when external energy is active.',
            eff_good: '● Good (≥67%)',
            eff_warn: '▲ Moderate (50–67%)',
            eff_low: '✖ Low (<50%)',
            bal_good: '● Balanced',
            bal_warn: '▲ Deviation',
            bal_low: '✖ High deviation',
            flow_ratio_label: 'Airflow ratio r (supply/extract)',
            glycol_props: 'Glycol: ρ =',
            target_prefix: 'Target',
            pdf_doc_subtitle: 'Heat Recovery Measurement & Efficiency Report',
            pdf_date: 'Timestamp',
            pdf_mode: 'Method',
            pdf_mode_liquid: 'External energy active (TE40/TE41/TE42)',
            pdf_mode_std: 'Standard air-side heat recovery',
            pdf_sec_schematic: '1. Process Schematic & Sensor Values',
            pdf_sec_params: '2. Measured Parameters',
            pdf_sec_results: '3. Calculation Results & Power Balance',
            pdf_param_col: 'Parameter',
            pdf_val_col: 'Value',
            pdf_result_col: 'Metric',
            pdf_diag_title: 'Power Balance Assessment',
            pdf_diag_balanced: 'Air-side and liquid-side powers align well (difference ≤ 15%).',
            pdf_diag_warn: 'Moderate discrepancy (15–30%) between air and liquid powers. Verify flows and sensors.',
            pdf_diag_low: 'Significant discrepancy (> 30%) between air and liquid powers. Check measurements and EG %.',
            pdf_diag_none: 'Power balance comparison requires both air and liquid flow inputs.',
            pdf_footer_left: 'ECONET Calculator — Heat Recovery Engineering Report',
            sensors: { s00: 'TE00', s10: 'TE10', s20: 'TE20', s21: 'TE21', s40: 'TE40', s41: 'TE41', s42: 'TE42' },
            diag_lbl: { j: 'Exhaust', p: 'Extract', t: 'Supply', u: 'Outdoor', pump: 'Ext. Power', meno: 'Supply', paluu: 'Return', tulo_h: 'Supply eff.', poisto_h: 'Extract eff.', ilma: 'Air', neste: 'Liquid' }
        },
        sv: {
            title: 'ECONET',
            subtitle: 'Temperaturverkningsgrad kalkylator',
            tab_inputs: 'Mätvärden',
            tab_results: 'Resultat & schema',
            params_heading: 'Mätparametrar',
            params_meta: 'GT-givare & flöden',
            air_section: 'Luftsidans mätvärden',
            target_name: 'Objektets / Projektets namn',
            target_placeholder: 't.ex. Brf Exempel',
            ulko: 'Utetemperatur (°C)',
            tulo: 'Tilluftstemperatur efter återvinning (°C)',
            poisto: 'Frånluftstemperatur (°C)',
            jate: 'Avluftstemperatur (°C)',
            flowtulo: 'Tilluftsflöde',
            flowpoisto: 'Frånluftsflöde',
            opt1: 'Friv.',
            opt2: 'Friv.',
            opt3: 'Frivillig',
            opt4: 'Friv.',
            opt5: 'Friv.',
            liquid_q: 'Tillsätts extern energi i systemet?',
            liquid_sub: 'Aktivera vätskekretsens GT40/GT41/GT42-givare',
            gt40: 'Vätsketemp. tilluftsbatteri fram GT40 (°C)',
            gt41: 'Vätsketemp. tilluftsbatteri retur GT41 (°C)',
            gt42: 'Vätsketemp. frånluftsbatteri retur GT42 (°C)',
            liquid_flow: 'Vätskeflöde',
            eg_pct: 'EG-koncentration',
            submit: 'Beräkna Verkningsgrad',
            res1: 'Tilluftens verkningsgrad',
            res2: 'Frånluftens verkningsgrad',
            schematic_title: 'Systemschema & givarvärden',
            tulo_patteri_otsikko: 'Tilluftsbatteriets effekter',
            poisto_patteri_otsikko: 'Frånluftsbatteriets effekter',
            res_ilma: 'Luftsida',
            res_neste: 'Vätskesida',
            ulkoinen_teho_otsikko: 'Extern energieffekt',
            btn_sample: 'Exempel',
            btn_reset: 'Rensa',
            btn_history: 'Historik',
            btn_save: 'Spara',
            btn_saved: 'Sparad',
            btn_pdf: 'Ladda ned PDF',
            btn_pdf_busy: 'Skapar PDF...',
            btn_email: 'E-post',
            btn_copy: 'Kopiera',
            history_title: 'Sparhistorik',
            history_sub: 'Tidigare sparade mätprotokoll',
            history_empty: 'Inga sparade mätningar ännu.',
            clear_history: 'Rensa historik',
            clear_confirm: 'Bekräfta rensning?',
            export_csv: 'Ladda ner CSV',
            load_item: 'Öppna',
            delete_item: 'Ta bort',
            saved_toast: 'Mätningen sparades i historiken.',
            copied_toast: 'Rapport kopierad till urklipp.',
            pdf_ready_toast: 'PDF-rapport nedladdad.',
            pdf_error_toast: 'Det gick inte att skapa PDF.',
            err_required: 'Ange giltiga värden för obligatoriska temperaturer (GT00, GT10, GT20).',
            err_liquid: 'Ange giltiga värden för vätsketemperaturer (GT40, GT41, GT42).',
            err_equal_temp: 'Frånlufts- och utetemperatur kan inte vara lika.',
            err_equal_liquid: 'GT40 och GT41 kan inte vara lika vid extern energi.',
            eff_good: '● Bra (≥67%)',
            eff_warn: '▲ Måttlig (50–67%)',
            eff_low: '✖ Låg (<50%)',
            bal_good: '● I balans',
            bal_warn: '▲ Avvikelse',
            bal_low: '✖ Stor avvikelse',
            flow_ratio_label: 'Luftflödeskvot r (tilluft/frånluft)',
            glycol_props: 'Glykol: ρ =',
            target_prefix: 'Objekt',
            pdf_doc_subtitle: 'Mät- och verkningsgradsrapport för värmeåtervinning',
            pdf_date: 'Tidpunkt',
            pdf_mode: 'Beräkningsmetod',
            pdf_mode_liquid: 'Extern energi aktiv (GT40/GT41/GT42)',
            pdf_mode_std: 'Standard luftsidig återvinning',
            pdf_sec_schematic: '1. Processchema & givarvärden',
            pdf_sec_params: '2. Uppmätta parametrar',
            pdf_sec_results: '3. Beräkningsresultat & effektbalans',
            pdf_param_col: 'Parameter',
            pdf_val_col: 'Värde',
            pdf_result_col: 'Storhet',
            pdf_diag_title: 'Bedömning av effektbalans',
            pdf_diag_balanced: 'Luft- och vätskesidans effekter stämmer väl överens (skillnad ≤ 15 %).',
            pdf_diag_warn: 'Måttlig avvikelse (15–30 %) mellan luft- och vätskesida. Kontrollera flöden och givare.',
            pdf_diag_low: 'Betydande avvikelse (> 30 %) mellan luft- och vätskesida. Kontrollera mätvärden och EG-halt.',
            pdf_diag_none: 'Effektbalansjämförelse kräver både luft- och vätskeflöde.',
            pdf_footer_left: 'ECONET Kalkylator — Teknisk rapport för värmeåtervinning',
            sensors: { s00: 'GT00', s10: 'GT10', s20: 'GT20', s21: 'GT21', s40: 'GT40', s41: 'GT41', s42: 'GT42' },
            diag_lbl: { j: 'Avluft', p: 'Frånluft', t: 'Tilluft', u: 'Uteluft', pump: 'Extern Eff.', meno: 'Fram', paluu: 'Retur', tulo_h: 'Tilluft verkn.', poisto_h: 'Frånluft verkn.', ilma: 'Luft', neste: 'Vätska' }
        }
    };

    // Helpers
    const escapeHtml = (str) => {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    const parseNumber = (val) => {
        if (val === null || val === undefined) return null;
        const trimmed = String(val).trim();
        if (trimmed === '') return null;
        const parsed = parseFloat(trimmed.replace(',', '.'));
        return Number.isFinite(parsed) ? parsed : NaN;
    };

    const fmt = (val, decimals = 1) => {
        if (val === null || val === undefined || Number.isNaN(val)) return '—';
        return Number(val).toFixed(decimals);
    };

    const showToast = (msg, type = 'info') => {
        const el = document.createElement('div');
        el.className = `toast ${type}`;
        el.textContent = msg;
        toastContainer.appendChild(el);
        setTimeout(() => {
            el.remove();
        }, 3200);
    };

    const loadHistory = () => {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(raw) ? raw : [];
        } catch {
            return [];
        }
    };

    const saveHistory = (list) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        historyCountEl.textContent = String(list.length);
    };

    const updateInlineHints = () => {
        const t = translations[currentLang];
        const ft = parseNumber(flowTuloInput.value);
        const fp = parseNumber(flowPoistoInput.value);
        if (ft !== null && !Number.isNaN(ft) && fp !== null && !Number.isNaN(fp) && fp > 0) {
            const ratio = ft / fp;
            flowRatioHint.textContent = `${t.flow_ratio_label}: ${ratio.toFixed(2)}  |  (1+r)/2 = ${((1 + ratio) / 2).toFixed(3)}`;
            flowRatioHint.classList.remove('hidden');
        } else {
            flowRatioHint.classList.add('hidden');
        }

        if (useLiquidCheckbox.checked) {
            const egRaw = parseNumber(egPctInput.value);
            const eg = egRaw !== null && !Number.isNaN(egRaw) ? Math.max(0, Math.min(100, egRaw)) : 0;
            const conc = eg / 100;
            const rho = 998 + (1113 - 998) * conc;
            const c = 4190 + (2360 - 4190) * conc;
            glycolHint.textContent = `${t.glycol_props} ${rho.toFixed(0)} kg/m³  ·  cp = ${c.toFixed(0)} J/(kg·K)  (EG ${eg.toFixed(0)}%)`;
            glycolHint.classList.remove('hidden');
        } else {
            glycolHint.classList.add('hidden');
        }
    };

    // Vector SVG Schematic Generator (supports 'dark' interactive viewport and 'light' A4 PDF sheet)
    const renderSchematicSVG = (record, lang = 'fi', theme = 'dark') => {
        const t = translations[lang] || translations.fi;
        const lbl = t.diag_lbl;
        const sns = t.sensors;

        const isLight = theme === 'light';
        const cBg = isLight ? '#ffffff' : '#0b1120';
        const cCard = isLight ? '#f8fafc' : '#111827';
        const cBorder = isLight ? '#cbd5e1' : '#334155';
        const cText = isLight ? '#0f172a' : '#f8fafc';
        const cMuted = isLight ? '#475569' : '#94a3b8';
        const cExhaust = '#ef4444';
        const cSupply = '#3b82f6';
        const cLiquidSupply = isLight ? '#dc2626' : '#f87171';
        const cLiquidReturn = isLight ? '#2563eb' : '#60a5fa';
        const cExt = '#f59e0b';
        const cDuctBg = isLight ? '#e2e8f0' : '#1e293b';

        const inp = record?.inputs || {};
        const res = record?.results || {};
        const hasData = Boolean(record);
        const liquidActive = Boolean(inp.isLiquidActive);

        const sTemp = (v) => (v !== null && v !== undefined && !Number.isNaN(v)) ? `${Number(v).toFixed(1)} °C` : '— °C';
        const sFlowAir = (v) => (v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(2)} m³/s` : '—';
        const sFlowLiq = (v) => (liquidActive && v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(2)} l/s` : '—';
        const sPow = (v) => (v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(1)} kW` : '— kW';
        const sPct = (v) => (v !== null && v !== undefined && !Number.isNaN(v)) ? `${Number(v).toFixed(1)} %` : '— %';

        const box = (x, y, w, h, label, value, accentColor = cBorder) => `
            <g>
                <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${cCard}" stroke="${accentColor}" stroke-width="1.25" />
                <text x="${x + w / 2}" y="${y + 13}" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(label)}</text>
                <text x="${x + w / 2}" y="${y + 29}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="${cText}">${escapeHtml(value)}</text>
            </g>
        `;

        return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 710 326" width="710" height="326" style="background:${cBg}; border-radius:8px; display:block;">
            <!-- EXHAUST DUCT (Top, Right to Left) -->
            <rect x="20" y="10" width="670" height="64" rx="8" fill="none" stroke="${cDuctBg}" stroke-width="1.5" />
            <line x1="650" y1="42" x2="78" y2="42" stroke="${cExhaust}" stroke-width="3" stroke-linecap="round" opacity="0.75" />
            <!-- Exhaust Arrows pointing left -->
            <polyline points="262,36 252,42 262,48" fill="none" stroke="${cExhaust}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <polyline points="480,36 470,42 480,48" fill="none" stroke="${cExhaust}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Exhaust Fan -->
            <circle cx="58" cy="42" r="15" fill="${cCard}" stroke="${cExhaust}" stroke-width="1.75" />
            <polygon points="64,34 49,42 64,50" fill="${cExhaust}" />
            <text x="58" y="68" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(sFlowAir(inp.flowPoisto))}</text>

            <!-- Exhaust Temp (TE21 / GT21) -->
            ${box(118, 23, 98, 38, `${lbl.j} (${sns.s21})`, sTemp(inp.jate), cExhaust)}

            <!-- Extract Coil -->
            <rect x="315" y="20" width="80" height="44" rx="6" fill="${cCard}" stroke="${cExhaust}" stroke-width="2" />
            <line x1="330" y1="26" x2="380" y2="58" stroke="${cExhaust}" stroke-width="1.2" opacity="0.4" />
            <line x1="380" y1="26" x2="330" y2="58" stroke="${cExhaust}" stroke-width="1.2" opacity="0.4" />
            <text x="355" y="46" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="${cText}">LTO</text>

            <!-- Extract Air Power -->
            ${box(414, 23, 96, 38, `${lbl.p} (${lbl.ilma})`, sPow(res.pIlmaPoisto), cBorder)}

            <!-- Extract Temp (TE20 / GT20) -->
            ${box(572, 23, 102, 38, `${lbl.p} (${sns.s20})`, sTemp(inp.poisto), cExhaust)}

            <!-- LIQUID CIRCUIT VERTICAL PIPES -->
            <!-- Left Pipe (Return: Supply Coil -> Extract Coil) -->
            <line x1="328" y1="64" x2="328" y2="260" stroke="${cLiquidReturn}" stroke-width="3.5" />
            <polyline points="323,167 328,157 333,167" fill="none" stroke="${cLiquidReturn}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Right Pipe (Supply: Extract Coil -> Supply Coil) -->
            <line x1="382" y1="64" x2="382" y2="260" stroke="${cLiquidSupply}" stroke-width="3.5" />

            <!-- Bypass Line -->
            <line x1="328" y1="100" x2="382" y2="100" stroke="${cMuted}" stroke-width="2.5" stroke-dasharray="4 3" />

            <!-- SV40 3-Way Valve -->
            <g fill="${cCard}" stroke="${cText}" stroke-width="1.5" stroke-linejoin="round">
                <path d="M 382 100 L 370 94 L 370 106 Z" />
                <path d="M 382 100 L 376 88 L 388 88 Z" />
                <path d="M 382 100 L 376 112 L 388 112 Z" />
            </g>
            <text x="366" y="88" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9" font-weight="700" fill="${cMuted}">SV40</text>

            <!-- Extract Return Temp (TE42 / GT42) -->
            ${box(414, 82, 104, 36, `${sns.s42} (${lbl.paluu})`, sTemp(liquidActive ? inp.gt42 : null), liquidActive ? cLiquidSupply : cBorder)}

            <!-- External Energy Branch -->
            <g opacity="${liquidActive ? '1' : '0.4'}">
                <line x1="382" y1="136" x2="554" y2="136" stroke="${cExt}" stroke-width="2.5" stroke-dasharray="${liquidActive ? 'none' : '4 3'}" />
                <polyline points="462,131 470,136 462,141" fill="none" stroke="${cExt}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <line x1="382" y1="158" x2="554" y2="158" stroke="${cExt}" stroke-width="2.5" stroke-dasharray="${liquidActive ? 'none' : '4 3'}" />
                <polyline points="470,153 462,158 470,163" fill="none" stroke="${cExt}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <line x1="544" y1="124" x2="544" y2="170" stroke="${cMuted}" stroke-width="1.2" stroke-dasharray="3 3" />
                ${box(560, 126, 124, 42, lbl.pump, sPow(liquidActive ? res.pNesteUlkoinen : null), liquidActive ? cExt : cBorder)}
            </g>

            <!-- Pump P40.1 -->
            <circle cx="382" cy="186" r="12" fill="${cCard}" stroke="${cText}" stroke-width="1.75" />
            <polygon points="376,180 388,180 382,193" fill="${cText}" />
            <text x="398" y="189" font-family="IBM Plex Mono, monospace" font-size="9" font-weight="700" fill="${cMuted}">P40.1 · ${escapeHtml(sFlowLiq(inp.flowLiquid))}</text>

            <!-- Supply Flow Temp (TE40 / GT40) -->
            ${box(414, 204, 104, 36, `${sns.s40} (${lbl.meno})`, sTemp(liquidActive ? inp.gt40 : null), liquidActive ? cLiquidSupply : cBorder)}

            <!-- Liquid Power Badges & Return Temp (TE41 / GT41) on Left -->
            ${box(204, 82, 104, 36, `${lbl.p} (${lbl.neste})`, sPow(res.pNestePoisto), cBorder)}
            ${box(204, 136, 104, 36, `${lbl.t} (${lbl.neste})`, sPow(res.pNesteTulo), cBorder)}
            ${box(204, 204, 104, 36, `${sns.s41} (${lbl.paluu})`, sTemp(liquidActive ? inp.gt41 : null), liquidActive ? cLiquidReturn : cBorder)}

            <!-- Efficiency Summary Panel (Left Middle) -->
            <rect x="20" y="94" width="166" height="132" rx="8" fill="${cCard}" stroke="${cBorder}" stroke-width="1.25" />
            <text x="32" y="116" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(lbl.tulo_h)}</text>
            <text x="32" y="140" font-family="IBM Plex Mono, monospace" font-size="18" font-weight="700" fill="${hasData ? cSupply : cMuted}">${escapeHtml(sPct(hasData ? res.tuloHyoty : null))}</text>
            <line x1="32" y1="156" x2="174" y2="156" stroke="${cBorder}" stroke-width="1" />
            <text x="32" y="178" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(lbl.poisto_h)}</text>
            <text x="32" y="202" font-family="IBM Plex Mono, monospace" font-size="18" font-weight="700" fill="${(hasData && res.poistoHyoty !== null) ? cExhaust : cMuted}">${escapeHtml(sPct(hasData ? res.poistoHyoty : null))}</text>

            <!-- SUPPLY DUCT (Bottom, Left to Right) -->
            <rect x="20" y="250" width="670" height="64" rx="8" fill="none" stroke="${cDuctBg}" stroke-width="1.5" />
            <line x1="40" y1="282" x2="632" y2="282" stroke="${cSupply}" stroke-width="3" stroke-linecap="round" opacity="0.75" />
            <!-- Supply Arrows pointing right -->
            <polyline points="248,276 258,282 248,288" fill="none" stroke="${cSupply}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <polyline points="468,276 478,282 468,288" fill="none" stroke="${cSupply}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Outdoor Temp (TE00 / GT00) -->
            ${box(36, 263, 102, 38, `${lbl.u} (${sns.s00})`, sTemp(inp.ulko), cSupply)}

            <!-- Supply Air Power -->
            ${box(198, 263, 98, 38, `${lbl.t} (${lbl.ilma})`, sPow(res.pIlmaTulo), cBorder)}

            <!-- Supply Coil -->
            <rect x="315" y="260" width="80" height="44" rx="6" fill="${cCard}" stroke="${cSupply}" stroke-width="2" />
            <line x1="330" y1="266" x2="380" y2="298" stroke="${cSupply}" stroke-width="1.2" opacity="0.4" />
            <line x1="380" y1="266" x2="330" y2="298" stroke="${cSupply}" stroke-width="1.2" opacity="0.4" />
            <text x="355" y="286" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="${cText}">LTO</text>

            <!-- Supply Temp (TE10 / GT10) -->
            ${box(494, 263, 102, 38, `${lbl.t} (${sns.s10})`, sTemp(inp.tulo), cSupply)}

            <!-- Supply Fan -->
            <circle cx="652" cy="282" r="15" fill="${cCard}" stroke="${cSupply}" stroke-width="1.75" />
            <polygon points="646,274 661,282 646,290" fill="${cSupply}" />
            <text x="652" y="308" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(sFlowAir(inp.flowTulo))}</text>
        </svg>
        `;
    };

    // Vertical Compact Vector SVG Schematic for Mobile Screens (<= 640px)
    const renderMobileSchematicSVG = (record, lang = 'fi') => {
        const t = translations[lang] || translations.fi;
        const lbl = t.diag_lbl;
        const sns = t.sensors;

        const cBg = '#0b1120';
        const cCard = '#111827';
        const cBorder = '#334155';
        const cText = '#f8fafc';
        const cMuted = '#94a3b8';
        const cExhaust = '#ef4444';
        const cSupply = '#3b82f6';
        const cLiquidSupply = '#f87171';
        const cLiquidReturn = '#60a5fa';
        const cExt = '#f59e0b';
        const cDuctBg = '#1e293b';

        const inp = record?.inputs || {};
        const res = record?.results || {};
        const hasData = Boolean(record);
        const liquidActive = Boolean(inp.isLiquidActive);

        const sTemp = (v) => (v !== null && v !== undefined && !Number.isNaN(v)) ? `${Number(v).toFixed(1)} °C` : '— °C';
        const sFlowAir = (v) => (v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(2)} m³/s` : '—';
        const sFlowLiq = (v) => (liquidActive && v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(2)} l/s` : '—';
        const sPow = (v) => (v !== null && v !== undefined && !Number.isNaN(v) && v > 0) ? `${Number(v).toFixed(1)} kW` : '— kW';
        const sPct = (v) => (v !== null && v !== undefined && !Number.isNaN(v)) ? `${Number(v).toFixed(1)} %` : '— %';

        const box = (x, y, w, h, label, value, accentColor = cBorder) => `
            <g>
                <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${cCard}" stroke="${accentColor}" stroke-width="1.25" />
                <text x="${x + w / 2}" y="${y + 13}" text-anchor="middle" font-family="IBM Plex Sans, sans-serif" font-size="9" font-weight="600" fill="${cMuted}">${escapeHtml(label)}</text>
                <text x="${x + w / 2}" y="${y + 29}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="700" fill="${cText}">${escapeHtml(value)}</text>
            </g>
        `;

        return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 420" width="350" height="420" style="background:${cBg}; border-radius:8px; display:block;">
            <!-- EXHAUST DUCT (Top, Right to Left) -->
            <rect x="6" y="8" width="338" height="96" rx="8" fill="none" stroke="${cDuctBg}" stroke-width="1.5" />
            <line x1="250" y1="33" x2="43" y2="33" stroke="${cExhaust}" stroke-width="2.5" stroke-linecap="round" opacity="0.7" />
            <polyline points="149,28 141,33 149,38" fill="none" stroke="${cExhaust}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Exhaust Fan -->
            <circle cx="26" cy="33" r="13" fill="${cCard}" stroke="${cExhaust}" stroke-width="1.75" />
            <polygon points="31,26 19,33 31,40" fill="${cExhaust}" />
            <text x="26" y="59" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600" fill="${cMuted}">${escapeHtml(sFlowAir(inp.flowPoisto))}</text>

            <!-- Exhaust Temp (TE21 / GT21) -->
            ${box(50, 14, 92, 38, `${lbl.j} (${sns.s21})`, sTemp(inp.jate), cExhaust)}

            <!-- Extract LTO Coil -->
            <rect x="152" y="14" width="68" height="38" rx="6" fill="${cCard}" stroke="${cExhaust}" stroke-width="2" />
            <line x1="164" y1="20" x2="208" y2="46" stroke="${cExhaust}" stroke-width="1.2" opacity="0.4" />
            <line x1="208" y1="20" x2="164" y2="46" stroke="${cExhaust}" stroke-width="1.2" opacity="0.4" />
            <text x="186" y="37" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="${cText}">LTO</text>

            <!-- Extract Temp (TE20 / GT20) -->
            ${box(230, 14, 106, 38, `${lbl.p} (${sns.s20})`, sTemp(inp.poisto), cExhaust)}

            <!-- Exhaust Row 2: Coil Powers (clear of x=168 and x=204 pipes) -->
            ${box(50, 58, 108, 38, `${lbl.p} (${lbl.ilma})`, sPow(res.pIlmaPoisto), cBorder)}
            ${box(214, 58, 122, 38, `${lbl.p} (${lbl.neste})`, sPow(res.pNestePoisto), cBorder)}

            <!-- LIQUID CIRCUIT VERTICAL PIPES -->
            <!-- Left Pipe (Return: Supply Coil -> Extract Coil) -->
            <line x1="168" y1="52" x2="168" y2="366" stroke="${cLiquidReturn}" stroke-width="3.2" />
            <polyline points="163,204 168,194 173,204" fill="none" stroke="${cLiquidReturn}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Right Pipe (Supply: Extract Coil -> Supply Coil) -->
            <line x1="204" y1="52" x2="204" y2="366" stroke="${cLiquidSupply}" stroke-width="3.2" />

            <!-- Bypass Line -->
            <line x1="168" y1="130" x2="204" y2="130" stroke="${cMuted}" stroke-width="2" stroke-dasharray="4 3" />

            <!-- SV40 3-Way Valve -->
            <g fill="${cCard}" stroke="${cText}" stroke-width="1.4" stroke-linejoin="round">
                <path d="M 204 130 L 193 125 L 193 135 Z" />
                <path d="M 204 130 L 199 119 L 209 119 Z" />
                <path d="M 204 130 L 199 141 L 209 141 Z" />
            </g>
            <text x="186" y="116" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="700" fill="${cMuted}">SV40</text>

            <!-- Extract Return Temp (TE42 / GT42) -->
            ${box(218, 112, 122, 36, `${sns.s42} (${lbl.paluu})`, sTemp(liquidActive ? inp.gt42 : null), liquidActive ? cLiquidSupply : cBorder)}

            <!-- External Energy Branch -->
            <g opacity="${liquidActive ? '1' : '0.4'}">
                <line x1="204" y1="168" x2="250" y2="168" stroke="${cExt}" stroke-width="2.2" stroke-dasharray="${liquidActive ? 'none' : '4 3'}" />
                <polyline points="224,163 232,168 224,173" fill="none" stroke="${cExt}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                <line x1="204" y1="188" x2="250" y2="188" stroke="${cExt}" stroke-width="2.2" stroke-dasharray="${liquidActive ? 'none' : '4 3'}" />
                <polyline points="232,183 224,188 232,193" fill="none" stroke="${cExt}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                <line x1="244" y1="156" x2="244" y2="198" stroke="${cMuted}" stroke-width="1.1" stroke-dasharray="3 3" />
                ${box(250, 158, 90, 40, lbl.pump, sPow(liquidActive ? res.pNesteUlkoinen : null), liquidActive ? cExt : cBorder)}
            </g>

            <!-- Pump P40.1 -->
            <circle cx="204" cy="224" r="11" fill="${cCard}" stroke="${cText}" stroke-width="1.6" />
            <polygon points="198,219 210,219 204,230" fill="${cText}" />
            <text x="220" y="227" font-family="IBM Plex Mono, monospace" font-size="9" font-weight="700" fill="${cMuted}">P40.1 · ${escapeHtml(sFlowLiq(inp.flowLiquid))}</text>

            <!-- Supply Flow Temp (TE40 / GT40) -->
            ${box(218, 246, 122, 36, `${sns.s40} (${lbl.meno})`, sTemp(liquidActive ? inp.gt40 : null), liquidActive ? cLiquidSupply : cBorder)}

            <!-- Efficiency Summary Panel (Left Middle) -->
            <rect x="6" y="112" width="142" height="120" rx="8" fill="${cCard}" stroke="${cBorder}" stroke-width="1.25" />
            <text x="16" y="132" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(lbl.tulo_h)}</text>
            <text x="16" y="157" font-family="IBM Plex Mono, monospace" font-size="18" font-weight="700" fill="${hasData ? cSupply : cMuted}">${escapeHtml(sPct(hasData ? res.tuloHyoty : null))}</text>
            <line x1="16" y1="171" x2="138" y2="171" stroke="${cBorder}" stroke-width="1" />
            <text x="16" y="191" font-family="IBM Plex Sans, sans-serif" font-size="9.5" font-weight="600" fill="${cMuted}">${escapeHtml(lbl.poisto_h)}</text>
            <text x="16" y="216" font-family="IBM Plex Mono, monospace" font-size="18" font-weight="700" fill="${(hasData && res.poistoHyoty !== null) ? cExhaust : cMuted}">${escapeHtml(sPct(hasData ? res.poistoHyoty : null))}</text>

            <!-- Supply Return Temp (TE41 / GT41) -->
            ${box(6, 246, 142, 36, `${sns.s41} (${lbl.paluu})`, sTemp(liquidActive ? inp.gt41 : null), liquidActive ? cLiquidReturn : cBorder)}

            <!-- SUPPLY DUCT (Bottom, Left to Right) -->
            <rect x="6" y="316" width="338" height="96" rx="8" fill="none" stroke="${cDuctBg}" stroke-width="1.5" />
            <line x1="100" y1="385" x2="312" y2="385" stroke="${cSupply}" stroke-width="2.5" stroke-linecap="round" opacity="0.7" />
            <polyline points="126,380 134,385 126,390" fill="none" stroke="${cSupply}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Supply Row 1: Coil Powers (clear of x=168 and x=204 pipes) -->
            ${box(14, 322, 144, 38, `${lbl.t} (${lbl.ilma})`, sPow(res.pIlmaTulo), cBorder)}
            ${box(214, 322, 102, 38, `${lbl.t} (${lbl.neste})`, sPow(res.pNesteTulo), cBorder)}

            <!-- Outdoor Temp (TE00 / GT00) -->
            ${box(14, 366, 98, 38, `${lbl.u} (${sns.s00})`, sTemp(inp.ulko), cSupply)}

            <!-- Supply LTO Coil -->
            <rect x="152" y="366" width="68" height="38" rx="6" fill="${cCard}" stroke="${cSupply}" stroke-width="2" />
            <line x1="164" y1="372" x2="208" y2="398" stroke="${cSupply}" stroke-width="1.2" opacity="0.4" />
            <line x1="208" y1="372" x2="164" y2="398" stroke="${cSupply}" stroke-width="1.2" opacity="0.4" />
            <text x="186" y="389" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700" fill="${cText}">LTO</text>

            <!-- Supply Temp (TE10 / GT10) -->
            ${box(228, 366, 84, 38, `${lbl.t} (${sns.s10})`, sTemp(inp.tulo), cSupply)}

            <!-- Supply Fan -->
            <circle cx="329" cy="385" r="12" fill="${cCard}" stroke="${cSupply}" stroke-width="1.75" />
            <polygon points="324,378 336,385 324,392" fill="${cSupply}" />
            <text x="340" y="360" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600" fill="${cMuted}">${escapeHtml(sFlowAir(inp.flowTulo))}</text>
        </svg>
        `;
    };

    const renderSchematicStage = (record) => {
        schematicViewport.innerHTML = `
            <div class="schematic-desktop">${renderSchematicSVG(record, currentLang, 'dark')}</div>
            <div class="schematic-mobile">${renderMobileSchematicSVG(record, currentLang)}</div>
        `;
    };

    const setMobileView = (view) => {
        if (!workspace) return;
        workspace.setAttribute('data-mobile-view', view);
        mobileTabButtons.forEach((btn) => {
            const active = btn.getAttribute('data-tab') === view;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    };

    const setEfficiencyVisuals = (value, valEl, barEl, statusEl) => {
        const t = translations[currentLang];
        if (value === null || value === undefined || Number.isNaN(value)) {
            valEl.textContent = '—';
            barEl.style.width = '0%';
            statusEl.textContent = '—';
            statusEl.className = 'status-text muted';
            return;
        }
        valEl.textContent = value.toFixed(1);
        barEl.style.width = `${Math.max(0, Math.min(100, value))}%`;
        if (value < 50) {
            barEl.style.backgroundColor = '#ef4444';
            statusEl.textContent = t.eff_low;
            statusEl.className = 'status-text low';
        } else if (value < 67) {
            barEl.style.backgroundColor = '#f59e0b';
            statusEl.textContent = t.eff_warn;
            statusEl.className = 'status-text warn';
        } else {
            barEl.style.backgroundColor = '#10b981';
            statusEl.textContent = t.eff_good;
            statusEl.className = 'status-text good';
        }
    };

    const setPowerBalanceVisuals = (pAir, pLiq, airCard, liqCard, badgeEl) => {
        const t = translations[currentLang];
        airCard.classList.remove('state-good', 'state-warn', 'state-low');
        liqCard.classList.remove('state-good', 'state-warn', 'state-low');
        badgeEl.className = 'balance-badge';
        badgeEl.textContent = '';

        if (pAir !== null && pLiq !== null && pAir > 0 && pLiq > 0) {
            const diffPct = (Math.abs(pAir - pLiq) / Math.max(pAir, pLiq)) * 100;
            const deltaHtml = `<span class="balance-delta">(Δ ${diffPct.toFixed(1)}%)</span>`;
            if (diffPct <= 15) {
                airCard.classList.add('state-good');
                liqCard.classList.add('state-good');
                badgeEl.classList.add('good');
                badgeEl.innerHTML = `<span>${escapeHtml(t.bal_good)}</span>${deltaHtml}`;
            } else if (diffPct <= 30) {
                airCard.classList.add('state-warn');
                liqCard.classList.add('state-warn');
                badgeEl.classList.add('warn');
                badgeEl.innerHTML = `<span>${escapeHtml(t.bal_warn)}</span>${deltaHtml}`;
            } else {
                airCard.classList.add('state-low');
                liqCard.classList.add('state-low');
                badgeEl.classList.add('low');
                badgeEl.innerHTML = `<span>${escapeHtml(t.bal_low)}</span>${deltaHtml}`;
            }
            return diffPct;
        }
        return null;
    };

    const buildPlainReportText = (record, lang = currentLang) => {
        const t = translations[lang] || translations.fi;
        const inp = record.inputs;
        const res = record.results;
        const lines = [
            `ECONET — ${t.subtitle}`,
            `${t.pdf_date}: ${record.date}`,
            `${t.target_prefix}: ${record.target || '—'}`,
            `----------------------------------------`,
            `${t.ulko}: ${fmt(inp.ulko)} °C`,
            `${t.tulo}: ${fmt(inp.tulo)} °C`,
            `${t.poisto}: ${fmt(inp.poisto)} °C`
        ];
        if (inp.jate !== null && !Number.isNaN(inp.jate)) lines.push(`${t.jate}: ${fmt(inp.jate)} °C`);
        if (inp.flowTulo !== null && !Number.isNaN(inp.flowTulo)) lines.push(`${t.flowtulo}: ${fmt(inp.flowTulo, 2)} m³/s`);
        if (inp.flowPoisto !== null && !Number.isNaN(inp.flowPoisto)) lines.push(`${t.flowpoisto}: ${fmt(inp.flowPoisto, 2)} m³/s`);
        if (inp.isLiquidActive) {
            lines.push(`${t.gt40}: ${fmt(inp.gt40)} °C`);
            lines.push(`${t.gt41}: ${fmt(inp.gt41)} °C`);
            lines.push(`${t.gt42}: ${fmt(inp.gt42)} °C`);
            if (inp.flowLiquid !== null && !Number.isNaN(inp.flowLiquid)) lines.push(`${t.liquid_flow}: ${fmt(inp.flowLiquid, 2)} l/s`);
            lines.push(`${t.eg_pct}: ${fmt(inp.egPct || 0, 0)} %`);
        }
        lines.push(`----------------------------------------`);
        lines.push(`${t.res1}: ${fmt(res.tuloHyoty)} %`);
        if (res.poistoHyoty !== null) lines.push(`${t.res2}: ${fmt(res.poistoHyoty)} %`);
        if (res.pIlmaTulo !== null) lines.push(`${t.tulo_patteri_otsikko} (${t.res_ilma}): ${fmt(Math.max(0, res.pIlmaTulo))} kW`);
        if (res.pNesteTulo !== null) lines.push(`${t.tulo_patteri_otsikko} (${t.res_neste}): ${fmt(res.pNesteTulo)} kW`);
        if (res.pIlmaPoisto !== null) lines.push(`${t.poisto_patteri_otsikko} (${t.res_ilma}): ${fmt(Math.max(0, res.pIlmaPoisto))} kW`);
        if (res.pNestePoisto !== null) lines.push(`${t.poisto_patteri_otsikko} (${t.res_neste}): ${fmt(res.pNestePoisto)} kW`);
        if (res.pNesteUlkoinen !== null) lines.push(`${t.ulkoinen_teho_otsikko}: ${fmt(res.pNesteUlkoinen)} kW`);
        return lines.join('\n');
    };

    const renderResultsUI = (record) => {
        const t = translations[currentLang];
        const inp = record.inputs;
        const res = record.results;

        schematicTargetLabel.textContent = record.target && record.target !== '-' ? record.target : '—';
        setEfficiencyVisuals(res.tuloHyoty, tuloResultEl, tuloBarEl, tuloStatusEl);

        if (res.poistoHyoty !== null) {
            poistoPercentUnitEl.textContent = '%';
            setEfficiencyVisuals(res.poistoHyoty, poistoResultEl, poistoBarEl, poistoStatusEl);
        } else {
            poistoPercentUnitEl.textContent = '';
            setEfficiencyVisuals(null, poistoResultEl, poistoBarEl, poistoStatusEl);
        }

        renderSchematicStage(record);

        let anyPower = false;

        // Supply Coil Powers
        if (res.pIlmaTulo !== null || res.pNesteTulo !== null) {
            anyPower = true;
            tuloTehoContainer.classList.remove('hidden');
            document.getElementById('tulo-ilma-teho-result').textContent = res.pIlmaTulo !== null ? Math.max(0, res.pIlmaTulo).toFixed(1) : '—';
            document.getElementById('tulo-neste-teho-result').textContent = res.pNesteTulo !== null ? res.pNesteTulo.toFixed(1) : '—';
            setPowerBalanceVisuals(
                res.pIlmaTulo !== null ? Math.max(0, res.pIlmaTulo) : null,
                res.pNesteTulo,
                document.getElementById('tulo-ilma-teho-card'),
                document.getElementById('tulo-neste-teho-card'),
                document.getElementById('tulo-balance-badge')
            );
        } else {
            tuloTehoContainer.classList.add('hidden');
        }

        // Extract Coil Powers
        if (res.pIlmaPoisto !== null || res.pNestePoisto !== null) {
            anyPower = true;
            poistoTehoContainer.classList.remove('hidden');
            document.getElementById('poisto-ilma-teho-result').textContent = res.pIlmaPoisto !== null ? Math.max(0, res.pIlmaPoisto).toFixed(1) : '—';
            document.getElementById('poisto-neste-teho-result').textContent = res.pNestePoisto !== null ? res.pNestePoisto.toFixed(1) : '—';
            setPowerBalanceVisuals(
                res.pIlmaPoisto !== null ? Math.max(0, res.pIlmaPoisto) : null,
                res.pNestePoisto,
                document.getElementById('poisto-ilma-teho-card'),
                document.getElementById('poisto-neste-teho-card'),
                document.getElementById('poisto-balance-badge')
            );
        } else {
            poistoTehoContainer.classList.add('hidden');
        }

        // External Energy Power
        if (res.pNesteUlkoinen !== null) {
            anyPower = true;
            ulkoinenTehoContainer.classList.remove('hidden');
            document.getElementById('ulkoinen-teho-result').textContent = res.pNesteUlkoinen.toFixed(1);
        } else {
            ulkoinenTehoContainer.classList.add('hidden');
        }

        powerSection.classList.toggle('hidden', !anyPower);
        actionBar.classList.remove('hidden');

        // Sync save button state
        if (record.isSavedToHistory) {
            btnSave.classList.add('saved-state');
            document.getElementById('t-btn-save').textContent = t.btn_saved;
        } else {
            btnSave.classList.remove('saved-state');
            document.getElementById('t-btn-save').textContent = t.btn_save;
        }
    };

    const runCalculation = () => {
        const t = translations[currentLang];
        formError.classList.add('hidden');
        [ulkoInput, tuloInput, poistoInput, gt40Input, gt41Input, gt42Input].forEach(el => el.classList.remove('input-invalid'));

        const ulko = parseNumber(ulkoInput.value);
        const tulo = parseNumber(tuloInput.value);
        const poisto = parseNumber(poistoInput.value);
        const jate = parseNumber(jateInput.value);
        const flowTulo = parseNumber(flowTuloInput.value);
        const flowPoisto = parseNumber(flowPoistoInput.value);
        const isLiquidActive = useLiquidCheckbox.checked;
        const gt40 = parseNumber(gt40Input.value);
        const gt41 = parseNumber(gt41Input.value);
        const gt42 = parseNumber(gt42Input.value);
        const flowLiquid = parseNumber(flowLiquidInput.value);
        const egPctParsed = parseNumber(egPctInput.value);
        const egPct = egPctParsed !== null && !Number.isNaN(egPctParsed) ? Math.max(0, Math.min(100, egPctParsed)) : 0;

        if (ulko === null || Number.isNaN(ulko) || tulo === null || Number.isNaN(tulo) || poisto === null || Number.isNaN(poisto)) {
            if (ulko === null || Number.isNaN(ulko)) ulkoInput.classList.add('input-invalid');
            if (tulo === null || Number.isNaN(tulo)) tuloInput.classList.add('input-invalid');
            if (poisto === null || Number.isNaN(poisto)) poistoInput.classList.add('input-invalid');
            formError.textContent = t.err_required;
            formError.classList.remove('hidden');
            return;
        }

        if (poisto === ulko) {
            poistoInput.classList.add('input-invalid');
            ulkoInput.classList.add('input-invalid');
            formError.textContent = t.err_equal_temp;
            formError.classList.remove('hidden');
            return;
        }

        if (isLiquidActive && (gt40 === null || Number.isNaN(gt40) || gt41 === null || Number.isNaN(gt41) || gt42 === null || Number.isNaN(gt42))) {
            if (gt40 === null || Number.isNaN(gt40)) gt40Input.classList.add('input-invalid');
            if (gt41 === null || Number.isNaN(gt41)) gt41Input.classList.add('input-invalid');
            if (gt42 === null || Number.isNaN(gt42)) gt42Input.classList.add('input-invalid');
            formError.textContent = t.err_liquid;
            formError.classList.remove('hidden');
            return;
        }

        if (isLiquidActive && gt40 === gt41) {
            gt40Input.classList.add('input-invalid');
            gt41Input.classList.add('input-invalid');
            formError.textContent = t.err_equal_liquid;
            formError.classList.remove('hidden');
            return;
        }

        // Supply air efficiency
        let tuloHyoty = 0;
        if (isLiquidActive) {
            const osoittaja = (gt42 - gt41) * (tulo - ulko);
            const nimittaja = (gt40 - gt41) * (poisto - ulko);
            if (nimittaja !== 0) tuloHyoty = (osoittaja / nimittaja) * 100;
        } else {
            tuloHyoty = ((tulo - ulko) / (poisto - ulko)) * 100;
        }

        const hasValidFlowRatio = flowTulo !== null && !Number.isNaN(flowTulo) && flowPoisto !== null && !Number.isNaN(flowPoisto) && flowPoisto > 0;
        const rLto = hasValidFlowRatio ? (flowTulo / flowPoisto) : null;
        if (rLto !== null) {
            tuloHyoty = ((1 + rLto) / 2) * tuloHyoty;
        }
        tuloHyoty = Math.max(0, Math.min(100, tuloHyoty));

        // Extract air efficiency
        let poistoHyoty = null;
        if (jate !== null && !Number.isNaN(jate)) {
            poistoHyoty = ((poisto - jate) / (poisto - ulko)) * 100;
            if (rLto !== null) {
                poistoHyoty = ((1 + rLto) / 2) * poistoHyoty;
            }
            poistoHyoty = Math.max(0, Math.min(100, poistoHyoty));
        }

        // Glycol properties & Powers
        const conc = egPct / 100.0;
        const rho = 998 + (1113 - 998) * conc;
        const c = 4190 + (2360 - 4190) * conc;

        const hasFlowTulo = flowTulo !== null && !Number.isNaN(flowTulo) && flowTulo > 0;
        const hasFlowPoisto = flowPoisto !== null && !Number.isNaN(flowPoisto) && flowPoisto > 0;
        const hasFlowLiquid = isLiquidActive && flowLiquid !== null && !Number.isNaN(flowLiquid) && flowLiquid > 0;

        const pIlmaTulo = hasFlowTulo ? flowTulo * 1.2 * (tulo - ulko) : null;
        const pNesteTulo = hasFlowLiquid ? (rho * c * flowLiquid * Math.abs(gt41 - gt40)) / 1000000.0 : null;
        const pIlmaPoisto = (jate !== null && !Number.isNaN(jate) && hasFlowPoisto) ? flowPoisto * 1.2 * (poisto - jate) : null;
        const pNestePoisto = hasFlowLiquid ? (rho * c * flowLiquid * Math.abs(gt42 - gt41)) / 1000000.0 : null;
        const pNesteUlkoinen = hasFlowLiquid ? (rho * c * flowLiquid * Math.abs(gt40 - gt42)) / 1000000.0 : null;

        const now = new Date();
        const record = {
            id: `${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
            date: now.toLocaleString(currentLang === 'en' ? 'en-GB' : currentLang === 'sv' ? 'sv-SE' : 'fi-FI'),
            isoDate: now.toISOString(),
            target: targetInput.value.trim() || '-',
            inputs: {
                ulko,
                tulo,
                poisto,
                jate: (jate !== null && !Number.isNaN(jate)) ? jate : null,
                flowTulo: (flowTulo !== null && !Number.isNaN(flowTulo)) ? flowTulo : null,
                flowPoisto: (flowPoisto !== null && !Number.isNaN(flowPoisto)) ? flowPoisto : null,
                isLiquidActive,
                gt40: isLiquidActive ? gt40 : null,
                gt41: isLiquidActive ? gt41 : null,
                gt42: isLiquidActive ? gt42 : null,
                flowLiquid: (isLiquidActive && flowLiquid !== null && !Number.isNaN(flowLiquid)) ? flowLiquid : null,
                egPct: isLiquidActive ? egPct : 0,
                rho,
                c
            },
            results: {
                tuloHyoty,
                poistoHyoty,
                rLto,
                pIlmaTulo,
                pNesteTulo,
                pIlmaPoisto,
                pNestePoisto,
                pNesteUlkoinen
            },
            isSavedToHistory: false
        };
        record.raportti_teksti = buildPlainReportText(record, currentLang);
        latestRecord = record;

        renderResultsUI(record);

        if (window.innerWidth <= 768) {
            setMobileView('results');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // High-Precision A4 PDF Datasheet Generator
    const generatePDFReport = async (record, triggerBtn = null) => {
        const t = translations[currentLang];
        if (!record) return;

        if (typeof window.html2pdf === 'undefined') {
            showToast(t.pdf_error_toast, 'error');
            return;
        }

        const originalText = triggerBtn ? triggerBtn.innerHTML : null;
        if (triggerBtn) {
            triggerBtn.disabled = true;
            triggerBtn.textContent = t.btn_pdf_busy;
        }

        const host = document.createElement('div');
        host.className = 'pdf-report-host';

        const inp = record.inputs;
        const res = record.results;
        const hasStructured = Boolean(inp && res);

        let bodyHtml = '';
        if (hasStructured) {
            const diffTulo = (res.pIlmaTulo !== null && res.pNesteTulo !== null && res.pIlmaTulo > 0 && res.pNesteTulo > 0)
                ? (Math.abs(Math.max(0, res.pIlmaTulo) - res.pNesteTulo) / Math.max(Math.max(0, res.pIlmaTulo), res.pNesteTulo)) * 100
                : null;
            const diffPoisto = (res.pIlmaPoisto !== null && res.pNestePoisto !== null && res.pIlmaPoisto > 0 && res.pNestePoisto > 0)
                ? (Math.abs(Math.max(0, res.pIlmaPoisto) - res.pNestePoisto) / Math.max(Math.max(0, res.pIlmaPoisto), res.pNestePoisto)) * 100
                : null;
            const maxDiff = Math.max(diffTulo ?? -1, diffPoisto ?? -1);
            let diagText = t.pdf_diag_none;
            if (maxDiff >= 0) {
                if (maxDiff <= 15) diagText = t.pdf_diag_balanced;
                else if (maxDiff <= 30) diagText = t.pdf_diag_warn;
                else diagText = t.pdf_diag_low;
            }

            const paramRows = [
                [t.ulko, `${fmt(inp.ulko)} °C`],
                [t.tulo, `${fmt(inp.tulo)} °C`],
                [t.poisto, `${fmt(inp.poisto)} °C`],
                [t.jate, inp.jate !== null ? `${fmt(inp.jate)} °C` : '—'],
                [t.flowtulo, inp.flowTulo !== null ? `${fmt(inp.flowTulo, 2)} m³/s` : '—'],
                [t.flowpoisto, inp.flowPoisto !== null ? `${fmt(inp.flowPoisto, 2)} m³/s` : '—']
            ];
            if (inp.isLiquidActive) {
                paramRows.push([t.gt40, `${fmt(inp.gt40)} °C`]);
                paramRows.push([t.gt41, `${fmt(inp.gt41)} °C`]);
                paramRows.push([t.gt42, `${fmt(inp.gt42)} °C`]);
                paramRows.push([t.liquid_flow, inp.flowLiquid !== null ? `${fmt(inp.flowLiquid, 2)} l/s` : '—']);
                paramRows.push([t.eg_pct, `${fmt(inp.egPct || 0, 0)} % (ρ=${fmt(inp.rho || 998, 0)} kg/m³)`]);
            }

            const resultRows = [
                [t.res1, `${fmt(res.tuloHyoty)} %`],
                [t.res2, res.poistoHyoty !== null ? `${fmt(res.poistoHyoty)} %` : '—'],
                [t.flow_ratio_label, res.rLto !== null ? res.rLto.toFixed(2) : '1.00 (oletus)'],
                [`${t.tulo_patteri_otsikko} (${t.res_ilma})`, res.pIlmaTulo !== null ? `${fmt(Math.max(0, res.pIlmaTulo))} kW` : '—'],
                [`${t.tulo_patteri_otsikko} (${t.res_neste})`, res.pNesteTulo !== null ? `${fmt(res.pNesteTulo)} kW` : '—'],
                [`${t.poisto_patteri_otsikko} (${t.res_ilma})`, res.pIlmaPoisto !== null ? `${fmt(Math.max(0, res.pIlmaPoisto))} kW` : '—'],
                [`${t.poisto_patteri_otsikko} (${t.res_neste})`, res.pNestePoisto !== null ? `${fmt(res.pNestePoisto)} kW` : '—']
            ];
            if (res.pNesteUlkoinen !== null) {
                resultRows.push([t.ulkoinen_teho_otsikko, `${fmt(res.pNesteUlkoinen)} kW`]);
            }

            bodyHtml = `
                <div class="pdf-kpi-row">
                    <div class="pdf-kpi-box">
                        <div class="pdf-kpi-label">${escapeHtml(t.res1)}</div>
                        <div class="pdf-kpi-val">${fmt(res.tuloHyoty)} %</div>
                        <div class="pdf-kpi-sub">${res.tuloHyoty >= 67 ? escapeHtml(t.eff_good) : res.tuloHyoty >= 50 ? escapeHtml(t.eff_warn) : escapeHtml(t.eff_low)}</div>
                    </div>
                    <div class="pdf-kpi-box">
                        <div class="pdf-kpi-label">${escapeHtml(t.res2)}</div>
                        <div class="pdf-kpi-val">${res.poistoHyoty !== null ? `${fmt(res.poistoHyoty)} %` : '—'}</div>
                        <div class="pdf-kpi-sub">${res.poistoHyoty !== null ? (res.poistoHyoty >= 67 ? escapeHtml(t.eff_good) : res.poistoHyoty >= 50 ? escapeHtml(t.eff_warn) : escapeHtml(t.eff_low)) : '—'}</div>
                    </div>
                    <div class="pdf-kpi-box">
                        <div class="pdf-kpi-label">${escapeHtml(t.tulo_patteri_otsikko)}</div>
                        <div class="pdf-kpi-val">${res.pIlmaTulo !== null ? `${fmt(Math.max(0, res.pIlmaTulo))} kW` : (res.pNesteTulo !== null ? `${fmt(res.pNesteTulo)} kW` : '—')}</div>
                        <div class="pdf-kpi-sub">${diffTulo !== null ? `Δ ${diffTulo.toFixed(1)}%` : escapeHtml(t.res_ilma)}</div>
                    </div>
                    <div class="pdf-kpi-box">
                        <div class="pdf-kpi-label">${escapeHtml(t.ulkoinen_teho_otsikko)}</div>
                        <div class="pdf-kpi-val">${res.pNesteUlkoinen !== null ? `${fmt(res.pNesteUlkoinen)} kW` : '—'}</div>
                        <div class="pdf-kpi-sub">${inp.isLiquidActive ? `${t.sensors.s40}–${t.sensors.s42}` : '—'}</div>
                    </div>
                </div>

                <div class="pdf-section-title">${escapeHtml(t.pdf_sec_schematic)}</div>
                <div class="pdf-schematic-box">
                    ${renderSchematicSVG(record, currentLang, 'light')}
                </div>

                <div class="pdf-tables-grid">
                    <div>
                        <div class="pdf-section-title">${escapeHtml(t.pdf_sec_params)}</div>
                        <table class="pdf-table">
                            <thead>
                                <tr>
                                    <th>${escapeHtml(t.pdf_param_col)}</th>
                                    <th style="text-align:right;">${escapeHtml(t.pdf_val_col)}</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${paramRows.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td class="num">${escapeHtml(v)}</td></tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div>
                        <div class="pdf-section-title">${escapeHtml(t.pdf_sec_results)}</div>
                        <table class="pdf-table">
                            <thead>
                                <tr>
                                    <th>${escapeHtml(t.pdf_result_col)}</th>
                                    <th style="text-align:right;">${escapeHtml(t.pdf_val_col)}</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${resultRows.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td class="num">${escapeHtml(v)}</td></tr>`).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="pdf-diagnostic-box">
                    <strong>${escapeHtml(t.pdf_diag_title)}:</strong> ${escapeHtml(diagText)}
                </div>
            `;
        } else {
            // Backwards compatibility for legacy localStorage items
            bodyHtml = `
                <div class="pdf-section-title">${escapeHtml(t.pdf_sec_results)}</div>
                <pre style="font-family:'IBM Plex Mono', monospace; font-size:11px; white-space:pre-wrap; padding:12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px;">${escapeHtml(record.raportti_teksti || '')}</pre>
            `;
        }

        host.innerHTML = `
            <div class="pdf-sheet">
                <div class="pdf-header">
                    <div>
                        <div class="pdf-brand">ECONET</div>
                        <div class="pdf-doc-subtitle">${escapeHtml(t.pdf_doc_subtitle)}</div>
                    </div>
                    <div class="pdf-meta-right">
                        <div class="pdf-meta-target">${escapeHtml(t.target_prefix)}: ${escapeHtml(record.target || '-')}</div>
                        <div>${escapeHtml(t.pdf_date)}: ${escapeHtml(record.date)}</div>
                        <div>${escapeHtml(t.pdf_mode)}: ${escapeHtml(inp?.isLiquidActive ? t.pdf_mode_liquid : t.pdf_mode_std)}</div>
                    </div>
                </div>
                ${bodyHtml}
                <div class="pdf-footer">
                    <span>${escapeHtml(t.pdf_footer_left)}</span>
                    <span>${escapeHtml(new Date().toISOString().slice(0, 10))}</span>
                </div>
            </div>
        `;

        document.body.appendChild(host);

        const safeTarget = (record.target || 'ECONET')
            .replace(/[^a-zA-Z0-9_\-\u00C0-\u017F]+/g, '_')
            .replace(/^_+|_+$/g, '') || 'ECONET';
        const dateStamp = (record.isoDate ? record.isoDate.slice(0, 10) : new Date().toISOString().slice(0, 10));
        const filename = `ECONET_${safeTarget}_${dateStamp}.pdf`;

        const sheetEl = host.querySelector('.pdf-sheet');
        const opt = {
            margin: [6, 8, 6, 8],
            filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff',
                logging: false,
                scrollX: 0,
                scrollY: 0
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        try {
            const pdf = await window.html2pdf().set(opt).from(sheetEl).toPdf().get('pdf');
            while (pdf.internal.getNumberOfPages() > 1) {
                pdf.deletePage(pdf.internal.getNumberOfPages());
            }
            pdf.save(filename);
            showToast(t.pdf_ready_toast, 'success');
        } catch (err) {
            console.error('PDF export error:', err);
            showToast(t.pdf_error_toast, 'error');
        } finally {
            host.remove();
            if (triggerBtn) {
                triggerBtn.disabled = false;
                triggerBtn.innerHTML = originalText;
            }
        }
    };

    // Language Switching
    const applyLanguage = (lang) => {
        currentLang = lang;
        const t = translations[lang];
        document.documentElement.lang = lang;

        document.getElementById('t-title').textContent = t.title;
        document.getElementById('t-subtitle').textContent = t.subtitle;
        const tabInputsEl = document.getElementById('t-tab-inputs');
        const tabResultsEl = document.getElementById('t-tab-results');
        if (tabInputsEl) tabInputsEl.textContent = t.tab_inputs;
        if (tabResultsEl) tabResultsEl.textContent = t.tab_results;
        document.getElementById('t-params-heading').textContent = t.params_heading;
        document.getElementById('t-params-meta').textContent = t.params_meta;
        document.getElementById('t-air-section').textContent = t.air_section;
        document.getElementById('t-target-name').textContent = t.target_name;
        targetInput.placeholder = t.target_placeholder;

        document.getElementById('t-ulko').textContent = t.ulko;
        document.getElementById('t-tulo').textContent = t.tulo;
        document.getElementById('t-poisto').textContent = t.poisto;
        document.getElementById('t-jate').textContent = t.jate;
        document.getElementById('s-ulko').textContent = t.sensors.s00;
        document.getElementById('s-tulo').textContent = t.sensors.s10;
        document.getElementById('s-poisto').textContent = t.sensors.s20;
        document.getElementById('s-jate').textContent = t.sensors.s21;
        document.getElementById('t-flowtulo').textContent = t.flowtulo;
        document.getElementById('t-flowpoisto').textContent = t.flowpoisto;
        document.getElementById('t-opt1').textContent = t.opt1;
        document.getElementById('t-opt2').textContent = t.opt2;
        document.getElementById('t-opt3').textContent = t.opt3;
        document.getElementById('t-opt4').textContent = t.opt4;
        document.getElementById('t-opt5').textContent = t.opt5;

        document.getElementById('t-liquid-q').textContent = t.liquid_q;
        document.getElementById('t-liquid-sub').textContent = t.liquid_sub;
        document.getElementById('t-gt40').textContent = t.gt40;
        document.getElementById('t-gt41').textContent = t.gt41;
        document.getElementById('t-gt42').textContent = t.gt42;
        document.getElementById('s-gt40').textContent = t.sensors.s40;
        document.getElementById('s-gt41').textContent = t.sensors.s41;
        document.getElementById('s-gt42').textContent = t.sensors.s42;
        document.getElementById('t-liquid-flow').textContent = t.liquid_flow;
        document.getElementById('t-eg-pct').textContent = t.eg_pct;
        document.getElementById('t-submit').textContent = t.submit;

        document.getElementById('t-res1').textContent = t.res1;
        document.getElementById('t-res2').textContent = t.res2;
        document.getElementById('t-schematic-title').textContent = t.schematic_title;
        document.getElementById('t-tulo-patteri-otsikko').textContent = t.tulo_patteri_otsikko;
        document.getElementById('t-poisto-patteri-otsikko').textContent = t.poisto_patteri_otsikko;
        document.getElementById('t-res-tulo-ilma-teho').textContent = t.res_ilma;
        document.getElementById('t-res-tulo-neste-teho').textContent = t.res_neste;
        document.getElementById('t-res-poisto-ilma-teho').textContent = t.res_ilma;
        document.getElementById('t-res-poisto-neste-teho').textContent = t.res_neste;
        document.getElementById('t-ulkoinen-teho-otsikko').textContent = t.ulkoinen_teho_otsikko;

        document.getElementById('t-btn-sample').textContent = t.btn_sample;
        document.getElementById('t-btn-reset').textContent = t.btn_reset;
        document.getElementById('t-btn-history').textContent = t.btn_history;
        document.getElementById('t-btn-save').textContent = latestRecord?.isSavedToHistory ? t.btn_saved : t.btn_save;
        document.getElementById('t-btn-pdf').textContent = t.btn_pdf;
        document.getElementById('t-btn-email').textContent = t.btn_email;
        document.getElementById('t-btn-copy').textContent = t.btn_copy;

        document.getElementById('t-history-title').textContent = t.history_title;
        document.getElementById('t-history-sub').textContent = t.history_sub;
        document.getElementById('t-clear-history').textContent = t.clear_history;
        document.getElementById('t-export-csv').textContent = t.export_csv;

        updateInlineHints();
        if (latestRecord) {
            latestRecord.raportti_teksti = buildPlainReportText(latestRecord, currentLang);
            renderResultsUI(latestRecord);
        } else {
            renderSchematicStage(null);
        }
    };

    mobileTabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            setMobileView(btn.getAttribute('data-tab'));
        });
    });

    document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.lang-btn[data-lang]').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            applyLanguage(e.currentTarget.getAttribute('data-lang'));
        });
    });

    // Liquid Circuit Toggle
    const toggleLiquidSection = (checked) => {
        if (checked) {
            liquidInputs.classList.add('expanded');
            gt40Input.required = true;
            gt41Input.required = true;
            gt42Input.required = true;
        } else {
            liquidInputs.classList.remove('expanded');
            gt40Input.required = false;
            gt41Input.required = false;
            gt42Input.required = false;
        }
        updateInlineHints();
    };

    useLiquidCheckbox.addEventListener('change', (e) => toggleLiquidSection(e.target.checked));
    [flowTuloInput, flowPoistoInput, egPctInput].forEach((input) => {
        input.addEventListener('input', updateInlineHints);
    });

    // Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        runCalculation();
    });

    // Sample & Reset Buttons
    btnSample.addEventListener('click', () => {
        targetInput.value = currentLang === 'en' ? 'North Wing AHU-02' : currentLang === 'sv' ? 'Norra Flygeln LB-02' : 'As Oy Esimerkki / IV-01';
        ulkoInput.value = '-12.0';
        tuloInput.value = '16.5';
        poistoInput.value = '21.5';
        jateInput.value = '-1.5';
        flowTuloInput.value = '1.20';
        flowPoistoInput.value = '1.35';
        useLiquidCheckbox.checked = true;
        toggleLiquidSection(true);
        gt40Input.value = '14.5';
        gt41Input.value = '-2.5';
        gt42Input.value = '11.8';
        flowLiquidInput.value = '0.85';
        egPctInput.value = '30';
        updateInlineHints();
        runCalculation();
    });

    btnReset.addEventListener('click', () => {
        form.reset();
        toggleLiquidSection(false);
        formError.classList.add('hidden');
        [ulkoInput, tuloInput, poistoInput, gt40Input, gt41Input, gt42Input].forEach(el => el.classList.remove('input-invalid'));
        latestRecord = null;
        schematicTargetLabel.textContent = '—';
        tuloResultEl.textContent = '0.0';
        tuloBarEl.style.width = '0%';
        tuloStatusEl.textContent = '—';
        tuloStatusEl.className = 'status-text muted';
        poistoResultEl.textContent = '—';
        poistoPercentUnitEl.textContent = '';
        poistoBarEl.style.width = '0%';
        poistoStatusEl.textContent = '—';
        poistoStatusEl.className = 'status-text muted';
        powerSection.classList.add('hidden');
        actionBar.classList.add('hidden');
        renderSchematicStage(null);
        updateInlineHints();
        setMobileView('inputs');
    });

    // Action Bar Handlers
    btnSave.addEventListener('click', () => {
        if (!latestRecord || latestRecord.isSavedToHistory) return;
        const list = loadHistory();
        latestRecord.isSavedToHistory = true;
        list.push(latestRecord);
        saveHistory(list);

        const t = translations[currentLang];
        btnSave.classList.add('saved-state');
        document.getElementById('t-btn-save').textContent = t.btn_saved;
        showToast(t.saved_toast, 'success');
    });

    btnPdf.addEventListener('click', () => {
        if (!latestRecord) return;
        generatePDFReport(latestRecord, btnPdf);
    });

    btnEmail.addEventListener('click', () => {
        if (!latestRecord) return;
        const t = translations[currentLang];
        const subject = encodeURIComponent(`ECONET ${t.subtitle} - ${latestRecord.target}`);
        const body = encodeURIComponent(latestRecord.raportti_teksti || buildPlainReportText(latestRecord, currentLang));
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    });

    btnCopy.addEventListener('click', async () => {
        if (!latestRecord) return;
        const t = translations[currentLang];
        const text = latestRecord.raportti_teksti || buildPlainReportText(latestRecord, currentLang);
        try {
            await navigator.clipboard.writeText(text);
            showToast(t.copied_toast, 'success');
        } catch {
            // Fallback textarea copy
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast(t.copied_toast, 'success');
        }
    });

    // History Modal
    const loadRecordIntoForm = (item) => {
        if (!item.inputs) return;
        const inp = item.inputs;
        targetInput.value = item.target && item.target !== '-' ? item.target : '';
        ulkoInput.value = inp.ulko ?? '';
        tuloInput.value = inp.tulo ?? '';
        poistoInput.value = inp.poisto ?? '';
        jateInput.value = inp.jate ?? '';
        flowTuloInput.value = inp.flowTulo ?? '';
        flowPoistoInput.value = inp.flowPoisto ?? '';
        useLiquidCheckbox.checked = Boolean(inp.isLiquidActive);
        toggleLiquidSection(Boolean(inp.isLiquidActive));
        gt40Input.value = inp.gt40 ?? '';
        gt41Input.value = inp.gt41 ?? '';
        gt42Input.value = inp.gt42 ?? '';
        flowLiquidInput.value = inp.flowLiquid ?? '';
        egPctInput.value = inp.egPct ?? '';
        updateInlineHints();
        runCalculation();
        closeHistoryModal();
    };

    const renderHistoryList = () => {
        const t = translations[currentLang];
        const list = loadHistory();
        historyCountEl.textContent = String(list.length);
        historyList.innerHTML = '';

        if (list.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'history-empty';
            empty.textContent = t.history_empty;
            historyList.appendChild(empty);
            return;
        }

        // Render newest first while keeping original index
        list.map((item, idx) => ({ item, idx })).reverse().forEach(({ item, idx }) => {
            const card = document.createElement('div');
            card.className = 'history-item';

            const hasStructured = Boolean(item.inputs && item.results);
            const summaryHtml = hasStructured
                ? `
                    <div class="history-summary-grid">
                        <span>${escapeHtml(t.res1)}: <strong>${fmt(item.results.tuloHyoty)} %</strong></span>
                        ${item.results.poistoHyoty !== null ? `<span>${escapeHtml(t.res2)}: <strong>${fmt(item.results.poistoHyoty)} %</strong></span>` : ''}
                        <span>${escapeHtml(t.sensors.s00)}/${escapeHtml(t.sensors.s10.slice(-2))}/${escapeHtml(t.sensors.s20.slice(-2))}: <strong>${fmt(item.inputs.ulko)} / ${fmt(item.inputs.tulo)} / ${fmt(item.inputs.poisto)} °C</strong></span>
                    </div>
                `
                : `<pre class="history-report-pre">${escapeHtml(item.raportti_teksti || '')}</pre>`;

            card.innerHTML = `
                <div class="history-item-head">
                    <div>
                        <div class="history-title">${escapeHtml(item.target || '-')}</div>
                        <div class="history-meta">${escapeHtml(item.date || '')}</div>
                    </div>
                    <div class="history-item-actions">
                        ${hasStructured ? `<button type="button" class="hist-btn load">${escapeHtml(t.load_item)}</button>` : ''}
                        <button type="button" class="hist-btn pdf">PDF</button>
                        <button type="button" class="hist-btn email">${escapeHtml(t.btn_email)}</button>
                        <button type="button" class="hist-btn delete">${escapeHtml(t.delete_item)}</button>
                    </div>
                </div>
                ${summaryHtml}
            `;

            const loadBtn = card.querySelector('.hist-btn.load');
            if (loadBtn) {
                loadBtn.addEventListener('click', () => loadRecordIntoForm(item));
            }

            const pdfBtn = card.querySelector('.hist-btn.pdf');
            pdfBtn.addEventListener('click', () => generatePDFReport(item, pdfBtn));

            card.querySelector('.hist-btn.email').addEventListener('click', () => {
                const subject = encodeURIComponent(`ECONET ${t.subtitle} - ${item.target || '-'}`);
                const body = encodeURIComponent(item.raportti_teksti || (hasStructured ? buildPlainReportText(item, currentLang) : ''));
                window.location.href = `mailto:?subject=${subject}&body=${body}`;
            });

            card.querySelector('.hist-btn.delete').addEventListener('click', () => {
                const updated = loadHistory();
                updated.splice(idx, 1);
                saveHistory(updated);
                renderHistoryList();
            });

            historyList.appendChild(card);
        });
    };

    const openHistoryModal = () => {
        renderHistoryList();
        historyModal.classList.add('open');
        historyModal.setAttribute('aria-hidden', 'false');
    };

    const closeHistoryModal = () => {
        historyModal.classList.remove('open');
        historyModal.setAttribute('aria-hidden', 'true');
        btnClearHistory.classList.remove('confirming');
        document.getElementById('t-clear-history').textContent = translations[currentLang].clear_history;
        clearTimeout(clearConfirmTimer);
    };

    btnHistory.addEventListener('click', openHistoryModal);
    btnCloseHistory.addEventListener('click', closeHistoryModal);
    historyBackdrop.addEventListener('click', closeHistoryModal);

    btnClearHistory.addEventListener('click', () => {
        const t = translations[currentLang];
        if (!btnClearHistory.classList.contains('confirming')) {
            btnClearHistory.classList.add('confirming');
            document.getElementById('t-clear-history').textContent = t.clear_confirm;
            clearConfirmTimer = setTimeout(() => {
                btnClearHistory.classList.remove('confirming');
                document.getElementById('t-clear-history').textContent = t.clear_history;
            }, 3500);
            return;
        }
        saveHistory([]);
        btnClearHistory.classList.remove('confirming');
        document.getElementById('t-clear-history').textContent = t.clear_history;
        renderHistoryList();
    });

    btnExportCsv.addEventListener('click', () => {
        const list = loadHistory();
        if (list.length === 0) return;
        const sns = translations[currentLang].sensors;
        const rows = [['Date', 'Target', 'SupplyEff_pct', 'ExtractEff_pct', `${sns.s00}_C`, `${sns.s10}_C`, `${sns.s20}_C`, `${sns.s21}_C`, 'Report']];
        list.forEach((item) => {
            const report = (item.raportti_teksti || '').replace(/"/g, '""');
            rows.push([
                `"${(item.date || '').replace(/"/g, '""')}"`,
                `"${(item.target || '').replace(/"/g, '""')}"`,
                item.results?.tuloHyoty != null ? item.results.tuloHyoty.toFixed(1) : '',
                item.results?.poistoHyoty != null ? item.results.poistoHyoty.toFixed(1) : '',
                item.inputs?.ulko ?? '',
                item.inputs?.tulo ?? '',
                item.inputs?.poisto ?? '',
                item.inputs?.jate ?? '',
                `"${report}"`
            ]);
        });
        const csvContent = '\uFEFF' + rows.map(r => r.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'econet_historia.csv';
        link.click();
        URL.revokeObjectURL(link.href);
    });

    // Initial Boot
    saveHistory(loadHistory());
    setMobileView('inputs');
    applyLanguage('fi');
});
