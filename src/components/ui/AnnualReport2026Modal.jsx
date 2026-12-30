import React, { useState, useEffect, useRef, useCallback } from 'react';
import { rawSupabaseClient } from '../../lib/supabase';

const WHATSAPP_SHARE_URL =
    'https://wa.me/?text=' +
    encodeURIComponent(
        'El año termina y no queremos dejar de desearles un próspero Año Nuevo a todo el equipo de VELOCCE SANTA FE. Les compartimos el informe anual de su desempeño 2026: 4.891 operaciones totales, 646 vehículos atendidos y 264 cierres de caja auditados. ¡Por un gran 2027!'
    );

const REPORT_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VELOCCE SANTA FE — Informe Anual 2026</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #06070a;
      --line: rgba(255, 255, 255, 0.08);
      --line-strong: rgba(255, 255, 255, 0.16);
      --text: #f4f4f6;
      --text-soft: #b4bac6;
      --text-muted: #6c7382;
      --accent: #e5a93c;
      --silver: #9fb2c8;
      --sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      --body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      --mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--body);
      line-height: 1.6;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    .atmosphere {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse 80% 55% at 78% -10%, rgba(229, 169, 60, 0.11), transparent 65%),
        radial-gradient(ellipse 60% 50% at 10% 35%, rgba(159, 178, 200, 0.06), transparent 60%),
        radial-gradient(ellipse 70% 45% at 50% 105%, rgba(229, 169, 60, 0.07), transparent 65%);
    }

    .horizon-lines {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      opacity: 0.35;
    }

    .page {
      position: relative;
      z-index: 1;
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 32px 72px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 0;
      border-bottom: 1px solid var(--line);
    }

    .identity { display: flex; align-items: center; gap: 14px; }
    .monogram { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; }
    .brand-title {
      font-family: var(--sans);
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--text);
    }
    .brand-title span {
      color: var(--text-muted);
      font-weight: 500;
      margin-left: 8px;
      letter-spacing: 0.1em;
    }

    .header-meta {
      display: flex;
      align-items: center;
      gap: 24px;
      font-family: var(--mono);
      font-size: 11px;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .live-indicator { display: inline-flex; align-items: center; gap: 8px; color: var(--text-soft); }
    .live-indicator::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 10px rgba(229, 169, 60, 0.7);
    }

    .hero {
      display: grid;
      grid-template-columns: 1.35fr 0.65fr;
      gap: 48px;
      align-items: end;
      padding: 56px 0 52px;
      border-bottom: 1px solid var(--line);
    }

    .eyebrow {
      font-family: var(--mono);
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 18px;
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .eyebrow::before { content: ''; width: 24px; height: 1px; background: var(--accent); }

    .hero h1 {
      font-family: var(--sans);
      font-size: clamp(32px, 4.4vw, 52px);
      font-weight: 700;
      line-height: 1.08;
      letter-spacing: -0.03em;
      color: var(--text);
      margin-bottom: 20px;
    }
    .hero h1 em {
      font-style: normal;
      background: linear-gradient(95deg, #f7dfaa 0%, #e5a93c 55%, #b87e1e 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .hero-lead { font-size: 16px; line-height: 1.72; color: var(--text-soft); max-width: 590px; }

    .hero-aside {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: space-between;
      height: 100%;
      padding-left: 28px;
      border-left: 1px solid var(--line);
      text-align: right;
    }

    .year-sculpture {
      font-family: var(--sans);
      font-size: clamp(58px, 7vw, 94px);
      font-weight: 800;
      line-height: 0.9;
      letter-spacing: -0.05em;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.16) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      user-select: none;
    }

    .year-caption {
      margin-top: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 0.06em;
    }
    .year-caption strong { color: var(--text-soft); font-weight: 500; }

    .kpi-band {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      border-bottom: 1px solid var(--line);
    }

    .kpi-cell { padding: 34px 24px 34px 0; position: relative; }
    .kpi-cell:not(:first-child) { padding-left: 24px; border-left: 1px solid var(--line); }
    .kpi-cell:last-child { padding-right: 0; }

    .kpi-kicker {
      font-family: var(--mono);
      font-size: 10.5px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kpi-kicker span.idx { color: rgba(229, 169, 60, 0.65); }

    .kpi-value {
      font-family: var(--sans);
      font-size: clamp(32px, 3.4vw, 44px);
      font-weight: 700;
      letter-spacing: -0.04em;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: var(--text);
      margin-bottom: 10px;
    }
    .kpi-value.accent { color: var(--accent); }
    .kpi-desc { font-size: 13.5px; color: var(--text-soft); font-weight: 500; margin-bottom: 4px; }
    .kpi-detail { font-size: 12px; color: var(--text-muted); }

    .analytics-section {
      display: grid;
      grid-template-columns: 1.55fr 0.85fr;
      border-bottom: 1px solid var(--line);
    }

    .chart-column { padding: 48px 40px 48px 0; border-right: 1px solid var(--line); }
    .ledger-column { padding: 48px 0 48px 40px; display: flex; flex-direction: column; justify-content: space-between; }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 26px;
      flex-wrap: wrap;
    }
    .section-label {
      font-family: var(--mono);
      font-size: 11px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 6px;
      display: block;
    }
    .section-title {
      font-family: var(--sans);
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--text);
    }

    .segmented {
      display: inline-flex;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 3px;
      gap: 2px;
    }
    .seg-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-family: var(--mono);
      font-size: 11px;
      letter-spacing: 0.04em;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .seg-btn:hover { color: var(--text); }
    .seg-btn.active {
      background: rgba(255, 255, 255, 0.09);
      color: var(--text);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
    }

    .readout-bar {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 12px 0 16px;
      border-top: 1px solid var(--line);
      margin-bottom: 6px;
      flex-wrap: wrap;
      gap: 12px;
    }
    .readout-month { font-family: var(--sans); font-size: 14.5px; font-weight: 600; color: var(--text); }
    .readout-metrics { display: flex; gap: 20px; font-family: var(--mono); font-size: 12px; font-variant-numeric: tabular-nums; }
    .rm-item { display: inline-flex; align-items: center; gap: 7px; color: var(--text-soft); }
    .rm-dot { width: 7px; height: 7px; border-radius: 50%; }

    .svg-wrap { width: 100%; position: relative; }
    svg.telemetry { width: 100%; height: auto; display: block; overflow: visible; }
    .axis-label { font-family: var(--mono); font-size: 10px; fill: var(--text-muted); letter-spacing: 0.06em; }
    .grid-line { stroke: rgba(255, 255, 255, 0.06); stroke-width: 1; }
    .curve-path { fill: none; stroke-width: 2.25; stroke-linecap: round; stroke-linejoin: round; }
    .data-point { transition: r 0.18s ease; cursor: pointer; }
    .hover-guide { stroke: rgba(229, 169, 60, 0.35); stroke-width: 1; stroke-dasharray: 3 4; pointer-events: none; opacity: 0; transition: opacity 0.15s ease; }

    .ledger-list { display: flex; flex-direction: column; }
    .ledger-row { padding: 16px 0; border-top: 1px solid var(--line); }
    .ledger-row:first-child { border-top: none; padding-top: 0; }
    .ledger-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px; }
    .ledger-name { font-size: 13px; color: var(--text-soft); font-weight: 500; }
    .ledger-val { font-family: var(--mono); font-size: 14.5px; font-weight: 600; color: var(--text); font-variant-numeric: tabular-nums; }
    .ledger-sub { font-size: 12px; color: var(--text-muted); margin-bottom: 9px; }
    .progress-track { width: 100%; height: 3px; background: rgba(255, 255, 255, 0.07); border-radius: 99px; overflow: hidden; }
    .progress-fill { height: 100%; width: 0%; border-radius: 99px; background: linear-gradient(90deg, var(--accent), #f7dfaa); transition: width 1.1s cubic-bezier(0.16, 1, 0.3, 1); }
    .progress-fill.silver { background: linear-gradient(90deg, #6b7d94, var(--silver)); }

    .infra-band { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1px solid var(--line); }
    .infra-item { padding: 36px 28px 36px 0; }
    .infra-item:not(:first-child) { padding-left: 28px; border-left: 1px solid var(--line); }
    .infra-item:last-child { padding-right: 0; }
    .infra-tag { font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; }
    .infra-metric { font-family: var(--sans); font-size: 26px; font-weight: 700; letter-spacing: -0.03em; color: var(--text); margin-bottom: 8px; font-variant-numeric: tabular-nums; }
    .infra-text { font-size: 13px; color: var(--text-muted); line-height: 1.65; }

    .letter-section {
      padding: 60px 0 32px;
      display: grid;
      grid-template-columns: 0.45fr 1fr;
      gap: 44px;
      align-items: start;
    }
    .letter-left h2 { font-family: var(--sans); font-size: 30px; font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; color: var(--text); }
    .letter-body { padding-left: 40px; border-left: 1px solid var(--line); }
    .letter-body p { font-size: 16px; line-height: 1.8; color: var(--text-soft); margin-bottom: 20px; }
    .letter-body p strong { color: var(--text); font-weight: 600; }
    .letter-quote {
      font-family: var(--sans);
      font-size: 19px;
      font-weight: 600;
      line-height: 1.48;
      letter-spacing: -0.015em;
      color: var(--text);
      padding: 20px 0 20px 22px;
      border-left: 2px solid var(--accent);
      margin: 26px 0 30px;
    }

    .signature-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-top: 24px;
      border-top: 1px solid var(--line);
      flex-wrap: wrap;
      gap: 20px;
    }
    .sig-name { font-family: var(--sans); font-size: 16px; font-weight: 700; color: var(--text); }
    .sig-role { font-family: var(--mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent); margin-top: 4px; }
    .sig-loc { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 999px;
      font-family: var(--sans);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s ease;
    }
    .btn-primary { background: var(--text); color: #06070a; border: 1px solid var(--text); }
    .btn-primary:hover { background: var(--accent); border-color: var(--accent); }
    .btn-secondary { background: transparent; color: var(--text-soft); border: 1px solid var(--line-strong); }
    .btn-secondary:hover { color: var(--text); border-color: rgba(255, 255, 255, 0.4); background: rgba(255, 255, 255, 0.04); }

    .footer {
      margin-top: 40px;
      padding-top: 22px;
      border-top: 1px solid var(--line);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: var(--mono);
      font-size: 10.5px;
      color: var(--text-muted);
      letter-spacing: 0.06em;
      flex-wrap: wrap;
      gap: 12px;
    }

    @media print {
      .no-print { display: none !important; }
      body { background: #06070a !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .page { padding: 14px 20px; }
    }

    @media (max-width: 900px) {
      .page { padding: 0 20px 56px; }
      .hero { grid-template-columns: 1fr; gap: 28px; padding: 36px 0; }
      .hero-aside { align-items: flex-start; text-align: left; padding-left: 0; border-left: none; border-top: 1px solid var(--line); padding-top: 20px; }
      .kpi-band { grid-template-columns: repeat(2, 1fr); }
      .kpi-cell:nth-child(odd) { padding-left: 0; border-left: none; }
      .kpi-cell:nth-child(1), .kpi-cell:nth-child(2) { border-bottom: 1px solid var(--line); }
      .analytics-section { grid-template-columns: 1fr; }
      .chart-column { padding: 36px 0; border-right: none; border-bottom: 1px solid var(--line); }
      .ledger-column { padding: 36px 0; }
      .infra-band { grid-template-columns: 1fr; }
      .infra-item { padding: 24px 0 !important; border-left: none !important; border-top: 1px solid var(--line); }
      .infra-item:first-child { border-top: none; }
      .letter-section { grid-template-columns: 1fr; gap: 24px; padding: 40px 0 20px; }
      .letter-body { padding-left: 0; border-left: none; }
      .header-meta { display: none; }
    }
  </style>
</head>
<body>
  <div class="atmosphere"></div>
  <svg class="horizon-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
    <path d="M-100 680 Q 480 540 1540 720" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
    <path d="M-100 740 Q 520 600 1540 780" fill="none" stroke="rgba(229,169,60,0.08)" stroke-width="1" />
    <circle cx="1180" cy="140" r="340" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1" />
    <circle cx="1180" cy="140" r="480" fill="none" stroke="rgba(255,255,255,0.025)" stroke-width="1" />
  </svg>

  <div class="page">
    <header class="header">
      <div class="identity">
        <div class="monogram" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none">
            <path d="M4 7L14.5 26L18.5 18.8L12 7H4Z" fill="#e5a93c" />
            <path d="M18.8 7L15.4 13.2L19.4 20.5L27.5 7H18.8Z" fill="#f4f4f6" />
          </svg>
        </div>
        <div class="brand-title">VELOCCE SANTA FE <span>/ INFORME ANUAL</span></div>
      </div>
      <div class="header-meta">
        <span>PERÍODO MAR — DIC 2026</span>
        <span class="live-indicator">SISTEMA AUDITADO</span>
      </div>
    </header>

    <section class="hero">
      <div>
        <div class="eyebrow">Cierre de Ciclo 2026 &nbsp;·&nbsp; Proyección 2027</div>
        <h1>
          El año termina y celebramos<br />
          <em>todo lo construido juntos.</em>
        </h1>
        <p class="hero-lead">
          No queremos cerrar este ciclo sin desearles un próspero Año Nuevo. Desde el inicio de la plataforma en marzo de 2026, cada jornada de VELOCCE SANTA FE se transformó en trazabilidad, control operativo y eficiencia sostenida. Este es el balance real de su desempeño.
        </p>
      </div>
      <div class="hero-aside">
        <div class="year-sculpture">2027</div>
        <div class="year-caption">
          <span>ALTA DE PLATAFORMA · <strong>04 MAR 2026</strong></span>
          <span>CORTE DE AUDITORÍA · <strong>30 DIC 2026</strong></span>
          <span>OPERACIONES TOTALES · <strong>4.891 SERVICIOS</strong></span>
        </div>
      </div>
    </section>

    <section class="kpi-band">
      <div class="kpi-cell">
        <div class="kpi-kicker"><span>CLIENTES &amp; FLOTA</span><span class="idx">01</span></div>
        <div class="kpi-value" data-target="646">646</div>
        <div class="kpi-desc">Vehículos con historial</div>
        <div class="kpi-detail">Pertenecientes a 642 clientes registrados</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-kicker"><span>TALLER &amp; LUBRICENTRO</span><span class="idx">02</span></div>
        <div class="kpi-value accent" data-target="902">902</div>
        <div class="kpi-desc">Órdenes de trabajo</div>
        <div class="kpi-detail">1.647 insumos y repuestos aplicados</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-kicker"><span>GOMERÍA &amp; MOSTRADOR</span><span class="idx">03</span></div>
        <div class="kpi-value" data-target="3989">3.989</div>
        <div class="kpi-desc">Servicios express</div>
        <div class="kpi-detail">Despacho ágil registrado de abril a diciembre</div>
      </div>
      <div class="kpi-cell">
        <div class="kpi-kicker"><span>CONTROL FINANCIERO</span><span class="idx">04</span></div>
        <div class="kpi-value" data-target="6359">6.359</div>
        <div class="kpi-desc">Movimientos de caja</div>
        <div class="kpi-detail">Consolidados en 264 cierres auditados</div>
      </div>
    </section>

    <section class="analytics-section">
      <div class="chart-column">
        <div class="section-header">
          <div>
            <span class="section-label">CURVA DE EVOLUCIÓN 2026</span>
            <h2 class="section-title">Volumen Operativo Mensual</h2>
          </div>
          <div class="segmented no-print" role="tablist">
            <button class="seg-btn active" data-mode="both">Combinado</button>
            <button class="seg-btn" data-mode="qs">Express</button>
            <button class="seg-btn" data-mode="ot">Órdenes</button>
          </div>
        </div>

        <div class="readout-bar">
          <div class="readout-month" id="ro-month">Acumulado Marzo — Diciembre 2026</div>
          <div class="readout-metrics">
            <span class="rm-item">
              <span class="rm-dot" style="background: var(--accent);"></span>
              Órdenes: <strong id="ro-ot" style="color:var(--text);">902</strong>
            </span>
            <span class="rm-item">
              <span class="rm-dot" style="background: var(--silver);"></span>
              Express: <strong id="ro-qs" style="color:var(--text);">3.989</strong>
            </span>
            <span class="rm-item">
              Total: <strong id="ro-total" style="color:var(--accent);">4.891</strong>
            </span>
          </div>
        </div>

        <div class="svg-wrap">
          <svg class="telemetry" id="telemetry-svg" viewBox="0 0 680 270"></svg>
        </div>
      </div>

      <div class="ledger-column">
        <div>
          <span class="section-label">HITOS DEL PERÍODO</span>
          <h2 class="section-title" style="margin-bottom: 22px;">Indicadores Clave</h2>
          <div class="ledger-list">
            <div class="ledger-row">
              <div class="ledger-top">
                <span class="ledger-name">Mes de mayor volumen combinado</span>
                <span class="ledger-val">Junio · 620</span>
              </div>
              <div class="ledger-sub">102 Órdenes de Trabajo + 518 Servicios Express</div>
              <div class="progress-track"><div class="progress-fill" data-width="100%"></div></div>
            </div>
            <div class="ledger-row">
              <div class="ledger-top">
                <span class="ledger-name">Récord en Órdenes de Trabajo</span>
                <span class="ledger-val">Agosto · 103</span>
              </div>
              <div class="ledger-sub">Seguido por Junio (102) y Julio (100)</div>
              <div class="progress-track"><div class="progress-fill" data-width="92%"></div></div>
            </div>
            <div class="ledger-row">
              <div class="ledger-top">
                <span class="ledger-name">Récord en Servicios Express</span>
                <span class="ledger-val">Septiembre · 523</span>
              </div>
              <div class="ledger-sub">Flujo constante por encima de 470 servicios/mes</div>
              <div class="progress-track"><div class="progress-fill silver" data-width="96%"></div></div>
            </div>
            <div class="ledger-row">
              <div class="ledger-top">
                <span class="ledger-name">Tasa de finalización de Órdenes</span>
                <span class="ledger-val">99,8%</span>
              </div>
              <div class="ledger-sub">900 órdenes cerradas y 2 actualmente en box</div>
              <div class="progress-track"><div class="progress-fill silver" data-width="99.8%"></div></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="infra-band">
      <div class="infra-item">
        <div class="infra-tag">GESTIÓN DE INVENTARIO</div>
        <div class="infra-metric" data-target="1148">1.148</div>
        <p class="infra-text">Productos catalogados con control por unidad y volumen al mililitro, articulados junto a <strong>29 proveedores</strong>.</p>
      </div>
      <div class="infra-item">
        <div class="infra-tag">EQUIPO Y ASISTENCIA</div>
        <div class="infra-metric" data-target="1861">1.861</div>
        <p class="infra-text">Registros de ingreso y egreso mediante PIN personal, acompañando el trabajo diario de <strong>9 integrantes activos</strong>.</p>
      </div>
      <div class="infra-item">
        <div class="infra-tag">ADOPCIÓN Y TRAZABILIDAD</div>
        <div class="infra-metric" data-target="71962">71.962</div>
        <p class="infra-text">Interacciones dentro de la plataforma y <strong>42.271 eventos de auditoría</strong> con respaldo en nube y continuidad offline.</p>
      </div>
    </section>

    <section class="letter-section">
      <div class="letter-left">
        <span class="section-label">MENSAJE DE CIERRE</span>
        <h2>Por un 2027 de crecimiento sostenido y precisión.</h2>
      </div>
      <div class="letter-body">
        <p>
          El año termina y no queremos dejar de desearles a todo el equipo de <strong>VELOCCE SANTA FE</strong> un Año Nuevo próspero, acompañado de salud, estabilidad y nuevos objetivos cumplidos.
        </p>
        <p>
          Cada cifra reflejada en este informe representa horas de trabajo real en los boxes, clientes fidelizados y una gestión cada vez más ordenada. Para nosotros es un verdadero orgullo haber acompañado esta evolución tecnológica desde marzo.
        </p>
        <div class="letter-quote">
          Por un 2027 que consolide este ritmo de crecimiento, con la misma excelencia en el servicio y la tranquilidad de contar con tecnología confiable en cada jornada.
        </div>

        <div class="signature-row">
          <div>
            <div class="sig-name">Nicolás Espinosa</div>
            <div class="sig-role">SmartFlow Digital · Ingeniería &amp; Soporte</div>
            <div class="sig-loc">Santa Fe, Argentina · Diciembre 2026</div>
          </div>

          <div class="actions no-print">
            <button class="btn btn-primary" onclick="window.print()">Exportar PDF</button>
            <a class="btn btn-secondary" href="${WHATSAPP_SHARE_URL}" target="_blank" rel="noopener">Compartir por WhatsApp</a>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <span>VELOCCE PRO · RESUMEN EJECUTIVO DE ACTIVIDAD 2026</span>
      <span>SMARTFLOW DIGITAL · DATOS AUDITADOS AL 30/12/2026</span>
    </footer>
  </div>

  <script>
    // Keep parent idle timer alive while reading & support Escape close
    ['mousemove', 'scroll', 'keydown', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, (e) => {
        try {
          if (evt === 'keydown' && e.key === 'Escape') {
            window.parent?.postMessage('close-annual-report-2026', '*');
          } else {
            window.parent?.dispatchEvent(new Event('mousemove'));
          }
        } catch (_) {}
      }, { passive: true });
    });

    // Animate bars & counters on load
    requestAnimationFrame(() => {
      document.querySelectorAll('.progress-fill').forEach((bar) => {
        bar.style.width = bar.dataset.width;
      });
      document.querySelectorAll('[data-target]').forEach((el) => {
        const target = parseInt(el.dataset.target, 10);
        const start = performance.now();
        const dur = 1150;
        function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.floor(target * eased).toLocaleString('es-AR');
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = target.toLocaleString('es-AR');
        }
        requestAnimationFrame(tick);
      });
    });

    const data = [
      { label: 'MAR', full: 'Marzo 2026', ot: 44, qs: 0 },
      { label: 'ABR', full: 'Abril 2026', ot: 55, qs: 316 },
      { label: 'MAY', full: 'Mayo 2026', ot: 84, qs: 394 },
      { label: 'JUN', full: 'Junio 2026', ot: 102, qs: 518 },
      { label: 'JUL', full: 'Julio 2026', ot: 100, qs: 501 },
      { label: 'AGO', full: 'Agosto 2026', ot: 103, qs: 479 },
      { label: 'SEP', full: 'Septiembre 2026', ot: 89, qs: 523 },
      { label: 'OCT', full: 'Octubre 2026', ot: 91, qs: 505 },
      { label: 'NOV', full: 'Noviembre 2026', ot: 90, qs: 470 },
      { label: 'DIC', full: 'Diciembre 2026 (al 30/12)', ot: 83, qs: 283 }
    ];

    const svg = document.getElementById('telemetry-svg');
    const roMonth = document.getElementById('ro-month');
    const roOt = document.getElementById('ro-ot');
    const roQs = document.getElementById('ro-qs');
    const roTotal = document.getElementById('ro-total');

    const W = 680, H = 270;
    const padL = 38, padR = 18, padT = 22, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    function smoothPath(pts) {
      if (pts.length < 2) return '';
      let d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2] || p2;
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = Math.min(padT + plotH, Math.max(padT, p1.y + (p2.y - p0.y) / 6));
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = Math.min(padT + plotH, Math.max(padT, p2.y - (p3.y - p1.y) / 6));
        d += ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      }
      return d;
    }

    function renderChart(mode) {
      const maxVal = mode === 'ot' ? 120 : 560;
      const ticks = mode === 'ot' ? [0, 30, 60, 90, 120] : [0, 140, 280, 420, 560];
      const xFor = (i) => padL + (i / (data.length - 1)) * plotW;
      const yFor = (v) => padT + plotH - (v / maxVal) * plotH;

      const otPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.ot) }));
      const qsPts = data.map((d, i) => ({ x: xFor(i), y: yFor(d.qs) }));
      const otLine = smoothPath(otPts);
      const qsLine = smoothPath(qsPts);
      const closeArea = (line, pts) =>
        line + ' L ' + pts[pts.length - 1].x.toFixed(1) + ' ' + (padT + plotH).toFixed(1) + ' L ' + pts[0].x.toFixed(1) + ' ' + (padT + plotH).toFixed(1) + ' Z';

      let html = '<defs>' +
        '<linearGradient id="gradGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e5a93c" stop-opacity="0.28"/><stop offset="100%" stop-color="#e5a93c" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="gradSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9fb2c8" stop-opacity="0.20"/><stop offset="100%" stop-color="#9fb2c8" stop-opacity="0"/></linearGradient>' +
        '</defs>';

      ticks.forEach((t) => {
        const y = yFor(t);
        html += '<line class="grid-line" x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" />';
        html += '<text class="axis-label" x="' + (padL - 10) + '" y="' + (y + 3) + '" text-anchor="end">' + t + '</text>';
      });

      html += '<line class="hover-guide" id="hover-guide" x1="0" y1="' + padT + '" x2="0" y2="' + (padT + plotH) + '" />';

      if (mode === 'both' || mode === 'qs') {
        html += '<path d="' + closeArea(qsLine, qsPts) + '" fill="url(#gradSilver)" />';
        html += '<path class="curve-path" d="' + qsLine + '" stroke="#9fb2c8" />';
      }
      if (mode === 'both' || mode === 'ot') {
        html += '<path d="' + closeArea(otLine, otPts) + '" fill="url(#gradGold)" />';
        html += '<path class="curve-path" d="' + otLine + '" stroke="#e5a93c" />';
      }

      const colW = plotW / data.length;
      data.forEach((d, i) => {
        const x = xFor(i);
        html += '<text class="axis-label" x="' + x + '" y="' + (H - 10) + '" text-anchor="middle">' + d.label + '</text>';
        if (mode === 'both' || mode === 'qs') {
          html += '<circle class="data-point" data-idx="' + i + '" cx="' + x + '" cy="' + qsPts[i].y + '" r="3.2" fill="#06070a" stroke="#9fb2c8" stroke-width="2" />';
        }
        if (mode === 'both' || mode === 'ot') {
          html += '<circle class="data-point" data-idx="' + i + '" cx="' + x + '" cy="' + otPts[i].y + '" r="3.5" fill="#06070a" stroke="#e5a93c" stroke-width="2" />';
        }
        html += '<rect x="' + (x - colW / 2) + '" y="' + padT + '" width="' + colW + '" height="' + plotH + '" fill="transparent" style="cursor:pointer;" data-hit="' + i + '" />';
      });

      svg.innerHTML = html;

      const guide = document.getElementById('hover-guide');
      svg.querySelectorAll('[data-hit]').forEach((rect) => {
        rect.addEventListener('mouseenter', () => {
          const i = parseInt(rect.dataset.hit, 10);
          const item = data[i];
          const x = xFor(i);
          guide.setAttribute('x1', x);
          guide.setAttribute('x2', x);
          guide.style.opacity = '1';
          roMonth.textContent = item.full;
          roOt.textContent = item.ot.toLocaleString('es-AR');
          roQs.textContent = item.qs.toLocaleString('es-AR');
          roTotal.textContent = (item.ot + item.qs).toLocaleString('es-AR');
          svg.querySelectorAll('.data-point').forEach((pt) => {
            pt.setAttribute('r', parseInt(pt.dataset.idx, 10) === i ? '5.5' : '3.2');
          });
        });
      });

      svg.addEventListener('mouseleave', () => {
        guide.style.opacity = '0';
        roMonth.textContent = 'Acumulado Marzo — Diciembre 2026';
        roOt.textContent = '902';
        roQs.textContent = '3.989';
        roTotal.textContent = '4.891';
        svg.querySelectorAll('.data-point').forEach((pt) => pt.setAttribute('r', '3.3'));
      });
    }

    renderChart('both');
    document.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderChart(btn.dataset.mode);
      });
    });
  </script>
</body>
</html>`;

export function AnnualReport2026Modal({ user, companyId }) {
    const [isOpen, setIsOpen] = useState(false);
    const iframeRef = useRef(null);

    const role = (user?.role || '').toLowerCase();
    const isManager = Boolean(
        user &&
        user.id &&
        user.id !== 'saas-master' &&
        companyId === 'piripi' &&
        (role === 'admin' || role === 'administrador' || role === 'gerente')
    );

    const storageKey = user?.id
        ? `velocce_annual_report_2026_seen_${companyId}_${user.id}`
        : null;

    const handleClose = useCallback(() => {
        setIsOpen(false);
        if (storageKey) {
            try {
                localStorage.setItem(storageKey, 'true');
            } catch (_) {}
        }
        if (rawSupabaseClient && user?.id && companyId) {
            rawSupabaseClient
                .from('audit_logs')
                .insert([
                    {
                        company_id: companyId,
                        employee_id: user.id,
                        action: 'ANNUAL_REPORT_2026_VIEWED',
                        path: '/annual-report-2026',
                        details: {
                            manager_name: user.name,
                            viewed_at: new Date().toISOString()
                        }
                    }
                ])
                .then(() => {})
                .catch(() => {});
        }
    }, [storageKey, user, companyId]);

    // Check one-time visibility (localStorage + Supabase audit_logs fallback across devices)
    useEffect(() => {
        if (!isManager || !storageKey) {
            setIsOpen(false);
            return;
        }

        try {
            if (localStorage.getItem(storageKey) === 'true') {
                setIsOpen(false);
                return;
            }
        } catch (_) {}

        let active = true;

        const checkSeen = async () => {
            try {
                if (rawSupabaseClient) {
                    const { data, error } = await rawSupabaseClient
                        .from('audit_logs')
                        .select('id')
                        .eq('company_id', companyId)
                        .eq('employee_id', user.id)
                        .eq('action', 'ANNUAL_REPORT_2026_VIEWED')
                        .limit(1);

                    if (!error && data && data.length > 0) {
                        try {
                            localStorage.setItem(storageKey, 'true');
                        } catch (_) {}
                        if (active) setIsOpen(false);
                        return;
                    }
                }
            } catch (_) {}

            if (active) {
                setIsOpen(true);
            }
        };

        checkSeen();

        return () => {
            active = false;
        };
    }, [isManager, storageKey, companyId, user?.id]);

    // Support Escape key from parent window or iframe
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') handleClose();
        };
        const onMessage = (e) => {
            if (e.data === 'close-annual-report-2026') handleClose();
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('message', onMessage);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('message', onMessage);
        };
    }, [isOpen, handleClose]);

    const handlePrintPdf = () => {
        try {
            iframeRef.current?.contentWindow?.focus();
            iframeRef.current?.contentWindow?.print();
        } catch (_) {
            handleDownloadHtml();
        }
    };

    const handleDownloadHtml = () => {
        try {
            const blob = new Blob([REPORT_HTML], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'VELOCCE_SANTA_FE_Informe_Anual_2026.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error descargando informe:', err);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Informe Anual 2026 VELOCCE SANTA FE"
            onClick={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 999990,
                background: 'rgba(3, 4, 7, 0.86)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'clamp(10px, 2.5vw, 28px)'
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '1160px',
                    height: 'min(90vh, 920px)',
                    background: '#06070a',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: '18px',
                    boxShadow: '0 32px 100px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(229, 169, 60, 0.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}
            >
                {/* Barra superior fija con acciones y crucecita de cierre */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '12px 18px',
                        background: '#0a0c12',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.09)',
                        flexShrink: 0,
                        flexWrap: 'wrap'
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            fontFamily: "'Inter', sans-serif",
                            fontSize: '12px',
                            fontWeight: 600,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: '#b4bac6'
                        }}
                    >
                        <span
                            style={{
                                width: 7,
                                height: 7,
                                borderRadius: '50%',
                                background: '#e5a93c',
                                boxShadow: '0 0 10px rgba(229, 169, 60, 0.7)'
                            }}
                        />
                        <span>Balance Anual 2026 · Vista Exclusiva Gerencia</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={handlePrintPdf}
                            title="Guardar como PDF o imprimir"
                            style={{
                                background: '#f4f4f6',
                                color: '#06070a',
                                border: 'none',
                                borderRadius: '999px',
                                padding: '7px 14px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>picture_as_pdf</span>
                            PDF
                        </button>

                        <button
                            type="button"
                            onClick={handleDownloadHtml}
                            title="Descargar informe interactivo"
                            style={{
                                background: 'rgba(255, 255, 255, 0.06)',
                                color: '#e2e8f0',
                                border: '1px solid rgba(255, 255, 255, 0.14)',
                                borderRadius: '999px',
                                padding: '7px 14px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>download</span>
                            Descargar
                        </button>

                        <a
                            href={WHATSAPP_SHARE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Enviar resumen por WhatsApp"
                            style={{
                                background: 'rgba(229, 169, 60, 0.14)',
                                color: '#f7dfaa',
                                border: '1px solid rgba(229, 169, 60, 0.35)',
                                borderRadius: '999px',
                                padding: '7px 14px',
                                fontSize: '12px',
                                fontWeight: 600,
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>share</span>
                            WhatsApp
                        </a>

                        <button
                            type="button"
                            onClick={handleClose}
                            aria-label="Cerrar informe y continuar a la plataforma"
                            title="Cerrar y continuar"
                            style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.08)',
                                border: '1px solid rgba(255, 255, 255, 0.16)',
                                color: '#ffffff',
                                fontSize: '20px',
                                lineHeight: 1,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginLeft: '4px'
                            }}
                        >
                            ×
                        </button>
                    </div>
                </div>

                {/* Contenido aislado en iframe para cero conflicto CSS con la app */}
                <iframe
                    ref={iframeRef}
                    title="Informe Anual 2026 VELOCCE SANTA FE"
                    srcDoc={REPORT_HTML}
                    style={{
                        width: '100%',
                        flex: 1,
                        border: 'none',
                        background: '#06070a'
                    }}
                />
            </div>
        </div>
    );
}
