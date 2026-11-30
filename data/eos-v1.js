/* eos-v1.js — extracted from apps publish 19 (round 31, commit 20b0780f),
   source: ~/workspace/apps/publish/hr-application.html
   (eosCompute lines 5428-5458; fmt line 4656; default rates from defaultSettings line 2131).
   End of service gratuity, Egyptian Labour Law 14/2025 (in force 1 Sep 2025).
   ADAPTATION NOTE: in the app, calcEOS() is DOM-bound (reads eosWage/eosYears/eosReason
   inputs and renders HTML) and eosRate() reads editable rates from data.settings.
   This standalone copy keeps eosCompute VERBATIM except eosRate(), which reads the
   same default rates from the local EOS_RATES object below (identical values to
   defaultSettings). calcEOS(wage, years, reason) is a pure wrapper returning the
   same {wage, years, reason, rows, totalMonths, total} object.
   SETTLEMENT WAGE RULE (verified in source, fillEosWage line 5459, PUBLISH 16,
   Amr 2026-11-30 00:33 EET): hazard allowance IS included in the EOS settlement wage:
   wage = basic salary + monthly allowances + hazard allowance.
   GRATUITY RULES (comment block lines 5412-5421):
   - Art. 172 (default): work after age 60 with no insurance rights — 0.5 month's wage
     per year for the first 5 years, 1 month per year after, on last wage.
   - Art. 154: employer ends a fixed-term contract of MORE than 5 years — 1 month per year.
   - Art. 241: termination for economic reasons — 1 month per year for the first 5 years,
     1.5 months per year after.
   - Art. 165: unlawful dismissal — at least 2 months' wage per year.
   - Resignation or expiry of term ('none'): no statutory gratuity.
   Fractional years are prorated. Rates are editable in the app Settings. */
'use strict';
var EOS_RATES = { eosFirst5Rate: 0.5, eosAfterRate: 1, eosArt154Rate: 1, eosArt241FirstRate: 1, eosArt241AfterRate: 1.5, eosArt165Rate: 2 };
var EOS_REASONS = { art172: 'Work after age 60 with no insurance rights (Art. 172)', art154: 'Employer ends a fixed-term contract of more than 5 years (Art. 154)', art241: 'Termination for economic reasons (Art. 241)', art165: 'Unlawful dismissal (Art. 165)', none: 'Resignation or expiry of term (no statutory gratuity)' };
function fmt(n){ return Math.round((+n||0)*100)/100; }
function eosRate(key, def){
  var v = EOS_RATES[key];
  return (v !== undefined && v !== null) ? +v : def;
}
function eosCompute(wage, years, reason){
  wage = +wage || 0; years = Math.max(0, +years || 0);
  var rows = [], totalMonths = 0;
  if (reason === 'art154'){
    var r154 = eosRate('eosArt154Rate', 1);
    var m154 = fmt(years * r154);
    rows.push({labelKey:'eos_all_years', years:years, rate:r154, months:m154});
    totalMonths = m154;
  } else if (reason === 'art165'){
    var r165 = eosRate('eosArt165Rate', 2);
    var m165 = fmt(years * r165);
    rows.push({labelKey:'eos_all_years', years:years, rate:r165, months:m165});
    totalMonths = m165;
  } else {
    var r1, r2;
    if (reason === 'art241'){ r1 = eosRate('eosArt241FirstRate', 1); r2 = eosRate('eosArt241AfterRate', 1.5); }
    else { r1 = eosRate('eosFirst5Rate', 0.5); r2 = eosRate('eosAfterRate', 1); } /* art172 (default) */
    var firstYears = Math.min(years, 5);
    var afterYears = Math.max(0, years - 5);
    var firstMonths = fmt(firstYears * r1);
    var afterMonths = fmt(afterYears * r2);
    rows.push({labelKey:'eos_first5', years:firstYears, rate:r1, months:firstMonths});
    rows.push({labelKey:'eos_after5', years:afterYears, rate:r2, months:afterMonths});
    totalMonths = fmt(firstMonths + afterMonths);
  }
  return {wage:wage, years:years, reason:reason, rows:rows, totalMonths:totalMonths, total:fmt(totalMonths * wage)};
}
/* Pure wrapper: calcEOS(wage, years, reason) -> {wage, years, reason, rows, totalMonths, total}.
   reason: 'art172' (default), 'art154', 'art241', 'art165', or 'none' (total 0). */
function calcEOS(wage, years, reason){
  if (reason === 'none') return { wage: +wage || 0, years: Math.max(0, +years || 0), reason: 'none', rows: [], totalMonths: 0, total: 0 };
  return eosCompute(wage, years, reason || 'art172');
}
/* Settlement wage: basic salary + monthly allowances + hazard allowance.
   Hazard allowance is INCLUDED per Amr's 2026-11-30 decision (PUBLISH 16). */
function eosSettlementWage(salary, allowances, hazardAllowance){
  return (+salary || 0) + (+allowances || 0) + (+hazardAllowance || 0);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fmt: fmt, eosRate: eosRate, eosCompute: eosCompute, calcEOS: calcEOS, eosSettlementWage: eosSettlementWage, EOS_RATES: EOS_RATES, EOS_REASONS: EOS_REASONS };
}
