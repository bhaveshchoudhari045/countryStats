// ── renderer.js ── Renders JSON data into rich HTML UI

// ───────── Helpers ─────────
function badge(text, color = 'gold') {
  return `<span class="badge badge-${color}">${text}</span>`;
}

function dataTable(rows) {
  const trs = rows.map(([key, val]) => `
    <tr>
      <td class="td-key">${key}</td>
      <td class="td-val">${formatValue(val)}</td>
    </tr>`).join('');
  return `<table class="data-table">${trs}</table>`;
}

function formatValue(val) {
  if (val === null || val === undefined || val === '' || val === 'N/A') return `<span style="color:var(--text-muted);font-style:italic;font-size:11px">N/A</span>`;
  if (Array.isArray(val)) {
    if (val.length === 0) return `<span style="color:var(--text-muted);font-style:italic;font-size:11px">None listed</span>`;
    return val.map(v => badge(v, 'sky')).join(' ');
  }
  return String(val);
}

function card(title, icon, content, countBadge = '') {
  return `
  <div class="info-card">
    <div class="card-header">
      <span class="card-header-icon">${icon}</span>
      <span class="card-header-title">${title}</span>
      ${countBadge ? `<span class="card-header-count">${countBadge}</span>` : ''}
    </div>
    ${content}
  </div>`;
}

function statGrid(stats) {
  const items = stats.map(([label, value, color]) => `
    <div class="stat-item">
      <div class="stat-label">${label}</div>
      <div class="stat-value ${color || ''}">${value || '—'}</div>
    </div>`).join('');
  return `<div class="stat-grid">${items}</div>`;
}

function listItems(items, color = 'gold') {
  if (!items || items.length === 0) return '<div style="padding:12px 14px;color:var(--text-muted);font-size:12px">No data available</div>';
  return `<div class="data-list">${items.map(item => `
    <div class="data-list-item">
      <div class="data-list-bullet" style="background:var(--${color})"></div>
      <div class="data-list-text">${item}</div>
    </div>`).join('')}</div>`;
}

function relMeter(label, value, max, color, score) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const colorMap = { gold: '#fbbf24', teal: '#2dd4bf', rose: '#fb7185', violet: '#a78bfa', sky: '#38bdf8' };
  const hex = colorMap[color] || '#fbbf24';
  return `
  <div class="rel-meter">
    <div class="rel-meter-label">
      <span class="rel-meter-name">${label}</span>
      <span class="rel-meter-val" style="color:${hex}">${score}</span>
    </div>
    <div class="rel-bar-track">
      <div class="rel-bar-fill" style="width:${pct}%;background:linear-gradient(90deg,${hex}88,${hex});border-radius:4px;" data-pct="${pct}"></div>
    </div>
  </div>`;
}

// Animate bars after render
function animateBars() {
  setTimeout(() => {
    document.querySelectorAll('.rel-bar-fill').forEach(bar => {
      const pct = bar.dataset.pct;
      bar.style.width = pct + '%';
    });
  }, 100);
}

// ───────── SINGLE COUNTRY RENDERER ─────────
function renderCountryReport(data, country) {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: '◈' },
    { id: 'geography', label: 'Geography', icon: '🗺' },
    { id: 'demographics', label: 'People', icon: '👥' },
    { id: 'government', label: 'Govt & Politics', icon: '🏛' },
    { id: 'economy', label: 'Economy', icon: '💰' },
    { id: 'infrastructure', label: 'Infrastructure', icon: '🏗' },
    { id: 'education', label: 'Education', icon: '📚' },
    { id: 'health', label: 'Health', icon: '🏥' },
    { id: 'culture', label: 'Culture', icon: '🎭' },
    { id: 'sports', label: 'Sports', icon: '⚽' },
    { id: 'global', label: 'Global', icon: '🌐' },
  ];

  const panels = {
    overview: renderOverview(data, country),
    geography: renderGeography(data),
    demographics: renderDemographics(data),
    government: renderGovernment(data),
    economy: renderEconomy(data),
    infrastructure: renderInfrastructure(data),
    education: renderEducation(data),
    health: renderHealth(data),
    culture: renderCulture(data),
    sports: renderSports(data),
    global: renderGlobal(data),
  };

  return { tabs, panels };
}

function renderOverview(data, country) {
  const o = data.overview || {};
  const qs = o.quick_stats || {};
  return `
    <div class="score-banner">
      <div class="score-circle">${country.flag}</div>
      <div class="score-info">
        <div class="score-label">INTELLIGENCE REPORT</div>
        <div class="score-title">${o.official_name || country.name}</div>
        <div class="score-desc">${o.continent || '—'} · ${o.region || '—'}</div>
      </div>
    </div>
    ${statGrid([
      ['Population', qs.population, 'gold'],
      ['Area', qs.area, 'teal'],
      ['GDP Nominal', qs.gdp_nominal, 'gold'],
      ['GDP / Capita', qs.gdp_per_capita, 'teal'],
    ])}
    ${card('Basic Identity', '◈', dataTable([
      ['Official Name', o.official_name],
      ['Common Name', o.common_name],
      ['Capital', o.capital],
      ['Largest City', o.largest_city],
      ['Official Languages', o.official_languages],
      ['Currency', qs.currency],
      ['Government Type', qs.government_type],
      ['Independence', qs.independence_date],
      ['National Motto', o.national_motto],
      ['National Symbol', o.national_symbol],
    ]))}
    ${card('Flag & Identity', '🏳', dataTable([
      ['Flag Description', o.flag_description],
      ['UN Member Since', qs.un_member_since],
    ]))}
  `;
}

function renderGeography(data) {
  const g = data.geography || {};
  return `
    ${statGrid([
      ['Total Area', g.total_area_km2, 'gold'],
      ['Land Area', g.land_area, ''],
      ['Coastline', g.coastline_km, 'teal'],
      ['Forest Coverage', g.forest_coverage_pct, 'teal'],
    ])}
    ${card('Physical Geography', '🗻', dataTable([
      ['Total Area (km²)', g.total_area_km2],
      ['Land Area', g.land_area],
      ['Water Area', g.water_area],
      ['Highest Point', g.highest_point],
      ['Lowest Point', g.lowest_point],
      ['Climate Type', g.climate_type],
      ['Seasonal Variations', g.seasonal_variations],
      ['Agricultural Zones', g.agricultural_zones],
      ['Urban vs Rural', g.urban_vs_rural],
    ]))}
    ${card('Borders & Water', '🌊', dataTable([
      ['Bordering Countries', g.bordering_countries],
      ['Coastline (km)', g.coastline_km],
      ['Major Rivers', g.major_rivers],
      ['Major Lakes', g.major_lakes],
    ]))}
    ${card('Natural Resources', '⛏', listItems(g.natural_resources, 'gold'))}
    ${card('National Parks', '🌿', listItems(g.national_parks, 'teal'))}
    ${card('Environmental Issues', '⚠️', listItems(g.major_environmental_issues, 'rose'))}
    ${card('Natural Disasters', '🌪', listItems(g.natural_disasters, 'rose'))}
    ${card('Environment', '♻', dataTable([
      ['Forest Coverage', g.forest_coverage_pct],
      ['Biodiversity', g.biodiversity_hotspot],
      ['Renewable Potential', g.renewable_resource_potential],
    ]))}
  `;
}

function renderDemographics(data) {
  const d = data.demographics || {};
  return `
    ${statGrid([
      ['Population', d.total_population, 'gold'],
      ['Density', d.population_density, ''],
      ['Life Expectancy', d.life_expectancy, 'teal'],
      ['Literacy Rate', d.literacy_rate, 'teal'],
    ])}
    ${card('Population Stats', '👥', dataTable([
      ['Total Population', d.total_population],
      ['Population Density', d.population_density],
      ['Growth Rate', d.population_growth_rate],
      ['Median Age', d.median_age],
      ['Birth Rate', d.birth_rate],
      ['Death Rate', d.death_rate],
      ['Life Expectancy', d.life_expectancy],
      ['Gender Ratio', d.gender_ratio],
      ['Household Size', d.household_size],
    ]))}
    ${card('Society', '🌍', dataTable([
      ['Urban Population', d.urban_population_pct],
      ['Literacy Rate', d.literacy_rate],
      ['Migration Trend', d.migration_trend],
      ['Refugee Statistics', d.refugee_statistics],
    ]))}
    ${card('Major Ethnic Groups', '🫂', listItems(d.major_ethnic_groups, 'violet'))}
    ${card('Minority Populations', '👤', listItems(d.minority_populations, 'sky'))}
  `;
}

function renderGovernment(data) {
  const g = data.government || {};
  return `
    ${card('Leadership', '🏛', dataTable([
      ['Government Type', g.government_type],
      ['Political System', g.political_system],
      ['Head of State', g.head_of_state],
      ['Head of Government', g.head_of_government],
      ['Legislature', g.legislature_structure],
      ['Judicial System', g.judicial_system],
      ['Election System', g.election_system],
      ['Admin Divisions', g.administrative_divisions],
      ['Voting Rights', g.voting_rights],
    ]))}
    ${card('Governance Indices', '📊', dataTable([
      ['Political Stability', g.political_stability_index],
      ['Corruption Index', g.corruption_perception_index],
      ['Press Freedom', g.press_freedom_index],
      ['Human Rights', g.human_rights_status],
    ]))}
    ${card('Constitution', '📜', dataTable([
      ['Constitution', g.constitution_details],
      ['Foreign Policy', g.foreign_policy_orientation],
    ]))}
    ${card('Major Political Parties', '🗳', listItems(g.major_political_parties, 'gold'))}
    ${card('Defense Alliances', '🛡', listItems(g.defense_alliances, 'teal'))}
    ${card('Military', '⚔️', dataTable([
      ['Military Structure', g.military_structure],
      ['Defense Budget', g.defense_budget],
    ]))}
  `;
}

function renderEconomy(data) {
  const e = data.economy || {};
  return `
    ${statGrid([
      ['GDP Nominal', e.gdp_nominal, 'gold'],
      ['GDP Growth', e.gdp_growth_rate, 'teal'],
      ['Unemployment', e.unemployment_rate, 'rose'],
      ['Inflation', e.inflation_rate, ''],
    ])}
    ${card('Macroeconomics', '💰', dataTable([
      ['GDP (Nominal)', e.gdp_nominal],
      ['GDP (PPP)', e.gdp_ppp],
      ['GDP Growth Rate', e.gdp_growth_rate],
      ['GDP Per Capita', e.gdp_per_capita],
      ['Inflation Rate', e.inflation_rate],
      ['Unemployment', e.unemployment_rate],
      ['Poverty Rate', e.poverty_rate],
      ['Public Debt (% GDP)', e.public_debt_pct_gdp],
      ['Gini Index', e.gini_index],
    ]))}
    ${card('Finance & Trade', '🏦', dataTable([
      ['Currency', e.currency],
      ['Central Bank', e.central_bank],
      ['Balance of Trade', e.balance_of_trade],
      ['Foreign Reserves', e.foreign_reserves],
      ['Stock Market', e.stock_market],
    ]))}
    ${card('Business Climate', '📈', dataTable([
      ['Ease of Business', e.ease_of_doing_business],
      ['Innovation Index', e.innovation_index],
      ['Tourism Revenue', e.tourism_revenue],
      ['Startup Ecosystem', e.startup_ecosystem],
    ]))}
    ${card('Major Industries', '🏭', listItems(e.major_industries, 'gold'))}
    ${card('Top Exports', '📦', listItems(e.top_exports, 'teal'))}
    ${card('Top Imports', '🚢', listItems(e.top_imports, 'sky'))}
    ${card('Top Trade Partners', '🤝', listItems(e.top_trade_partners, 'violet'))}
    ${card('Economic Challenges', '⚡', listItems(e.economic_challenges, 'rose'))}
    ${card('GDP Breakdown', '📊', dataTable([
      ['Agricultural Output', e.agricultural_output],
      ['Industrial (% GDP)', e.industrial_output_pct_gdp],
      ['Services (% GDP)', e.service_sector_pct_gdp],
    ]))}
  `;
}

function renderInfrastructure(data) {
  const i = data.infrastructure || {};
  return `
    ${statGrid([
      ['Internet', i.internet_penetration_pct, 'teal'],
      ['Mobile', i.mobile_penetration_pct, 'teal'],
      ['Electricity', i.electricity_access_pct, 'gold'],
      ['Clean Water', i.water_supply_access_pct, 'sky'],
    ])}
    ${card('Transport Network', '🛣', dataTable([
      ['Road Network (km)', i.road_network_km],
      ['Railway (km)', i.railway_network_km],
      ['Logistics Index', i.logistics_performance_index],
    ]))}
    ${card('Major Airports', '✈️', listItems(i.major_airports, 'sky'))}
    ${card('Major Seaports', '⚓', listItems(i.major_seaports, 'teal'))}
    ${card('Connectivity', '📡', dataTable([
      ['Internet Penetration', i.internet_penetration_pct],
      ['Mobile Penetration', i.mobile_penetration_pct],
      ['Digital Infrastructure', i.digital_infrastructure],
    ]))}
    ${card('Utilities', '⚡', dataTable([
      ['Electricity Access', i.electricity_access_pct],
      ['Water Supply Access', i.water_supply_access_pct],
      ['Sanitation Access', i.sanitation_access_pct],
      ['Renewable Energy', i.renewable_energy_pct],
    ]))}
    ${card('Smart Cities', '🌆', listItems(i.smart_cities, 'gold'))}
  `;
}

function renderEducation(data) {
  const e = data.education || {};
  return `
    ${card('Education System', '📚', dataTable([
      ['System Overview', e.education_system],
      ['Primary Enrollment', e.school_enrollment_primary],
      ['Secondary Enrollment', e.school_enrollment_secondary],
      ['Higher Ed Enrollment', e.higher_education_enrollment],
      ['Govt Spending (% GDP)', e.government_education_spending_pct_gdp],
      ['STEM Development', e.stem_development],
      ['Vocational Training', e.vocational_training],
      ['Brain Drain/Gain', e.brain_drain_gain],
    ]))}
    ${card('Top Universities', '🎓', listItems(e.top_universities, 'gold'))}
    ${card('Innovation Hubs', '💡', listItems(e.innovation_hubs, 'teal'))}
    ${card('Scientific Achievements', '🔬', listItems(e.scientific_achievements, 'violet'))}
  `;
}

function renderHealth(data) {
  const h = data.health || {};
  return `
    ${statGrid([
      ['Health Spending', h.health_expenditure_pct_gdp, 'teal'],
      ['Doctors/1000', h.doctors_per_1000, 'gold'],
      ['Infant Mortality', h.infant_mortality_rate, 'rose'],
      ['Vaccination', h.vaccination_coverage, 'teal'],
    ])}
    ${card('Healthcare System', '🏥', dataTable([
      ['System Type', h.healthcare_system],
      ['Expenditure (% GDP)', h.health_expenditure_pct_gdp],
      ['Insurance Coverage', h.health_insurance_coverage],
      ['Doctors per 1000', h.doctors_per_1000],
      ['Life Quality Index', h.life_quality_index],
      ['Pandemic Response', h.pandemic_response],
    ]))}
    ${card('Health Metrics', '📊', dataTable([
      ['Infant Mortality', h.infant_mortality_rate],
      ['Maternal Mortality', h.maternal_mortality_rate],
      ['Vaccination Coverage', h.vaccination_coverage],
      ['Mental Health', h.mental_health_awareness],
    ]))}
    ${card('Major Diseases', '🦠', listItems(h.major_diseases, 'rose'))}
  `;
}

function renderCulture(data) {
  const c = data.culture || {};
  return `
    ${card('Cultural Overview', '🎭', dataTable([
      ['Cultural Diversity', c.cultural_diversity_score],
      ['Traditional Clothing', c.traditional_clothing],
      ['Cinema Industry', c.cinema_industry],
      ['Social Norms', c.social_norms],
      ['Family Structure', c.family_structure],
    ]))}
    ${card('Major Religions', '🕌', listItems(c.major_religions, 'gold'))}
    ${card('Languages & Dialects', '🗣', listItems(c.languages_dialects, 'sky'))}
    ${card('Festivals & Traditions', '🎉', listItems(c.major_festivals, 'violet'))}
    ${card('Traditional Customs', '🏺', listItems(c.major_traditions, 'gold'))}
    ${card('National Cuisine', '🍽', listItems(c.national_cuisine, 'teal'))}
    ${card('Arts & Performance', '🎵', listItems(c.arts_music_dance, 'violet'))}
    ${card('Notable Literature', '📖', listItems(c.notable_literature, 'sky'))}
    ${card('UNESCO Heritage Sites', '🏛', listItems(c.unesco_sites, 'gold'))}
    ${card('Cultural Heritage Sites', '🗿', listItems(c.cultural_heritage_sites, 'teal'))}
  `;
}

function renderSports(data) {
  const s = data.sports || {};
  return `
    ${statGrid([
      ['National Sport', s.national_sport, 'gold'],
      ['Olympic Medals', s.olympic_medals_total, 'gold'],
      ['FIFA Ranking', s.fifa_ranking, 'teal'],
      ['Popular Sport', s.popular_sports ? s.popular_sports[0] : '—', ''],
    ])}
    ${card('Sports Overview', '⚽', dataTable([
      ['National Sport', s.national_sport],
      ['Olympic Medals (Total)', s.olympic_medals_total],
      ['FIFA World Ranking', s.fifa_ranking],
    ]))}
    ${card('Popular Sports', '🏆', listItems(s.popular_sports, 'gold'))}
    ${card('Major Stadiums', '🏟', listItems(s.major_stadiums, 'teal'))}
    ${card('International Achievements', '🥇', listItems(s.sports_achievements, 'violet'))}
  `;
}

function renderGlobal(data) {
  const g = data.global_presence || {};
  return `
    ${card('Global Standing', '🌐', dataTable([
      ['Diplomatic Relations', g.diplomatic_relations_count],
      ['Global Influence Index', g.global_influence_index],
      ['UN Security Council', g.un_security_council],
      ['Foreign Aid', g.foreign_aid_given_or_received],
      ['Strategic Vision', g.strategic_vision],
    ]))}
    ${card('International Organizations', '🏢', listItems(g.international_organizations, 'gold'))}
    ${card('Climate Commitments', '🌱', listItems(g.climate_commitments, 'teal'))}
    ${card('National Holidays', '🎊', listItems(g.national_holidays, 'sky'))}
    ${card('Future Challenges', '🔮', listItems(g.future_challenges, 'rose'))}
  `;
}

// ───────── COMPARISON RENDERER ─────────
function renderComparisonReport(data, countryA, countryB) {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: '⇌' },
    { id: 'diplomacy', label: 'Diplomacy', icon: '🏛' },
    { id: 'defense', label: 'Defense', icon: '⚔️' },
    { id: 'economy', label: 'Economy', icon: '💰' },
    { id: 'energy', label: 'Energy', icon: '⚡' },
    { id: 'culture', label: 'Culture', icon: '🎭' },
    { id: 'history', label: 'History', icon: '📜' },
    { id: 'multilateral', label: 'Multilateral', icon: '🌐' },
    { id: 'perception', label: 'Perception', icon: '📰' },
    { id: 'future', label: 'Future', icon: '🔮' },
  ];

  const panels = {
    overview: renderCompOverview(data, countryA, countryB),
    diplomacy: renderCompDiplomacy(data, countryA, countryB),
    defense: renderCompDefense(data, countryA, countryB),
    economy: renderCompEconomy(data, countryA, countryB),
    energy: renderCompEnergy(data),
    culture: renderCompCulture(data, countryA, countryB),
    history: renderCompHistory(data),
    multilateral: renderCompMultilateral(data),
    perception: renderCompPerception(data, countryA, countryB),
    future: renderCompFuture(data),
  };

  return { tabs, panels };
}

function renderCompOverview(data, cA, cB) {
  const o = data.overview || {};
  const score = o.relationship_score || 5;
  const scoreColor = score >= 7 ? 'teal' : score >= 4 ? 'gold' : 'rose';
  return `
    <div class="compare-header">
      <div class="compare-country">
        <div class="compare-flag">${cA.flag}</div>
        <div class="compare-name">${cA.name}</div>
      </div>
      <div class="compare-vs">vs</div>
      <div class="compare-country">
        <div class="compare-flag">${cB.flag}</div>
        <div class="compare-name">${cB.name}</div>
      </div>
    </div>
    <div class="score-banner">
      <div class="score-circle" style="color:var(--${scoreColor});border-color:var(--${scoreColor})">${score}/10</div>
      <div class="score-info">
        <div class="score-label">RELATIONSHIP SCORE</div>
        <div class="score-title">${o.relationship_type || 'Bilateral Relations'}</div>
        <div class="score-desc">${o.relationship_summary || ''}</div>
      </div>
    </div>
    ${relMeter('Diplomatic Strength', score, 10, scoreColor, `${score}/10`)}
    ${card('Relationship Identity', '⇌', dataTable([
      ['Relationship Type', o.relationship_type],
      ['Diplomatic Recognition', o.diplomatic_recognition],
      ['Relations Established', o.relations_established_year],
      ['Geographic Proximity', o.geographic_proximity],
      ['Historical Perception', o.historical_perception],
    ]))}
    ${card(`Strategic Importance`, '🎯', dataTable([
      [`${cA.name} → ${cB.name}`, o.strategic_importance_a_to_b],
      [`${cB.name} → ${cA.name}`, o.strategic_importance_b_to_a],
    ]))}
    ${card('Shared Regional Groups', '🌍', listItems(o.shared_regional_groups, 'teal'))}
  `;
}

function renderCompDiplomacy(data, cA, cB) {
  const d = data.diplomacy || {};
  return `
    ${card('Diplomatic Presence', '🏛', dataTable([
      [`${cA.name} Embassy in ${cB.name}`, d.embassy_a_in_b],
      [`${cB.name} Embassy in ${cA.name}`, d.embassy_b_in_a],
      ['Diplomatic Missions', d.diplomatic_missions],
      ['Meetings Frequency', d.bilateral_meetings_frequency],
      ['Visa Agreement', d.visa_agreement],
      ['Crisis Communication', d.crisis_communication],
      ['Track II Diplomacy', d.track_2_diplomacy],
      ['Cultural Diplomacy', d.cultural_diplomacy],
    ]))}
    ${card('Strategic Dialogues', '🗣', listItems(d.strategic_dialogues, 'gold'))}
    ${card('Agreements Signed', '📋', listItems(d.agreements_signed, 'teal'))}
    ${card('MoUs', '📄', listItems(d.mous, 'sky'))}
    ${card('Diplomatic Tensions', '⚠️', listItems(d.diplomatic_tensions, 'rose'))}
    ${card('Soft Power Tools', '💫', listItems(d.soft_power_tools, 'violet'))}
    ${card('Recent Diplomatic Events', '📰', listItems(d.recent_diplomatic_events, 'gold'))}
  `;
}

function renderCompDefense(data, cA, cB) {
  const d = data.defense || {};
  return `
    ${card('Defense Overview', '⚔️', dataTable([
      ['Alliance Status', d.defense_alliance_status],
      ['Military Cooperation', d.military_cooperation],
      ['Intelligence Sharing', d.intelligence_sharing],
      ['Counter-Terrorism', d.counter_terrorism],
      ['Border Disputes', d.border_disputes],
      ['Military Aid', d.military_aid],
      ['Arms Trade', d.arms_trade],
      ['Cybersecurity', d.cybersecurity_cooperation],
      ['Maritime Security', d.maritime_security],
      ['Strategic Deterrence', d.strategic_deterrence],
    ]))}
    ${card('Joint Military Exercises', '🪖', listItems(d.joint_exercises, 'gold'))}
    ${card('Conflict History', '🕊', listItems(d.conflict_history, 'rose'))}
    ${card('Ceasefire Agreements', '📜', listItems(d.ceasefire_agreements, 'teal'))}
    ${card('Security Challenges', '🔐', listItems(d.security_challenges, 'rose'))}
  `;
}

function renderCompEconomy(data, cA, cB) {
  const e = data.economy || {};
  return `
    ${card('Trade Overview', '💰', dataTable([
      ['Bilateral Trade Volume', e.bilateral_trade_volume],
      ['Trade Balance', e.trade_balance],
      ['FDI (A→B)', e.fdi_a_to_b],
      ['FDI (B→A)', e.fdi_b_to_a],
      ['Energy Trade', e.energy_trade],
      ['Technology Trade', e.technology_trade],
      ['Agricultural Trade', e.agricultural_trade],
      ['Supply Chain Integration', e.supply_chain_integration],
      ['Economic Sanctions', e.economic_sanctions],
      ['Future Trade Potential', e.future_trade_potential],
    ]))}
    ${card(`${cA.name} Exports to ${cB.name}`, '📦', listItems(e.major_exports_a_to_b, 'gold'))}
    ${card(`${cB.name} Exports to ${cA.name}`, '🚢', listItems(e.major_exports_b_to_a, 'teal'))}
    ${card('Trade Agreements', '🤝', listItems(e.trade_agreements, 'sky'))}
    ${card('Joint Ventures', '🏗', listItems(e.joint_ventures, 'violet'))}
    ${card('Economic Corridors', '🛤', listItems(e.economic_corridors, 'teal'))}
    ${card('Trade Disputes', '⚖️', listItems(e.trade_disputes, 'rose'))}
  `;
}

function renderCompEnergy(data) {
  const e = data.energy || {};
  return `
    ${card('Energy Relations', '⚡', dataTable([
      ['Oil Trade', e.oil_trade],
      ['Gas Cooperation', e.gas_cooperation],
      ['Nuclear Cooperation', e.nuclear_cooperation],
      ['Electricity Trade', e.electricity_trade],
      ['Mineral Trade', e.mineral_trade],
      ['Energy Security', e.energy_security_cooperation],
      ['Resource Conflicts', e.resource_conflicts],
      ['Energy Investments', e.energy_investments],
    ]))}
    ${card('Renewable Energy Cooperation', '🌱', dataTable([
      ['Cooperation', e.renewable_energy_cooperation],
    ]))}
    ${card('Joint Energy Projects', '🔋', listItems(e.joint_energy_projects, 'gold'))}
  `;
}

function renderCompCulture(data, cA, cB) {
  const c = data.culture || {};
  return `
    ${card('People-to-People', '🫂', dataTable([
      [`${cA.name} Diaspora in ${cB.name}`, c.diaspora_a_in_b],
      [`${cB.name} Diaspora in ${cA.name}`, c.diaspora_b_in_a],
      [`Tourism ${cA.name}→${cB.name}`, c.tourism_a_to_b],
      [`Tourism ${cB.name}→${cA.name}`, c.tourism_b_to_a],
      ['People-to-People Ties', c.people_to_people_ties],
      ['Religious Connections', c.religious_connections],
      ['Shared Heritage', c.shared_heritage],
      ['Media Exchange', c.media_exchange],
      ['Sports Relations', c.sports_relations],
      ['Cultural Conflicts', c.cultural_conflicts],
    ]))}
    ${card('Student Exchange', '🎓', dataTable([['Programs', c.student_exchange]]))}
    ${card('Cultural Exchange Programs', '🎨', listItems(c.cultural_exchange_programs, 'gold'))}
    ${card('Educational Collaborations', '📚', listItems(c.educational_collaborations, 'teal'))}
    ${card('Sister Cities', '🏙', listItems(c.sister_cities, 'sky'))}
  `;
}

function renderCompHistory(data) {
  const h = data.history || {};
  return `
    ${card('Historical Context', '📜', dataTable([
      ['First Contact', h.first_contact],
      ['Colonial Connections', h.colonial_connections],
      ['Cold War Alignment', h.cold_war_alignment],
      ['Post-Cold War Changes', h.post_cold_war_changes],
      ['Reconciliation Efforts', h.reconciliation_efforts],
    ]))}
    ${card('Wars Fought', '⚔️', listItems(h.wars_fought, 'rose'))}
    ${card('Peace Treaties', '🕊', listItems(h.peace_treaties, 'teal'))}
    ${card('Historical Alliances', '🤝', listItems(h.historical_alliances, 'gold'))}
    ${card('Major Agreements Timeline', '📅', listItems(h.major_agreements_timeline, 'sky'))}
    ${card('Historical Disputes', '⚠️', listItems(h.historical_disputes, 'rose'))}
    ${card('Historical Grievances', '😤', listItems(h.historical_grievances, 'rose'))}
    ${card('Legacy Issues', '📌', listItems(h.legacy_issues, 'violet'))}
  `;
}

function renderCompMultilateral(data) {
  const m = data.multilateral || {};
  return `
    ${card('Multilateral Cooperation', '🌐', dataTable([
      ['UN Voting Alignment', m.un_voting_alignment],
      ['Climate Cooperation', m.climate_cooperation],
      ['Global Health', m.global_health_cooperation],
      ['Space Collaboration', m.space_collaboration],
      ['Sanctions Alignment', m.sanctions_alignment],
      ['Global Conflict Positions', m.global_conflict_positions],
    ]))}
    ${card('Shared Memberships', '🏛', listItems(m.shared_memberships, 'gold'))}
    ${card('Peacekeeping Missions', '🪖', listItems(m.peacekeeping_missions, 'teal'))}
    ${card('Trade Bloc Participation', '💱', listItems(m.trade_bloc_participation, 'sky'))}
    ${card('Technology Alliances', '💻', listItems(m.tech_alliances, 'violet'))}
  `;
}

function renderCompPerception(data, cA, cB) {
  const p = data.perception || {};
  return `
    ${card('Media Portrayal', '📰', dataTable([
      [`${cA.name} Media on ${cB.name}`, p.media_portrayal_a_of_b],
      [`${cB.name} Media on ${cA.name}`, p.media_portrayal_b_of_a],
      ['Information Warfare', p.information_warfare],
    ]))}
    ${card('Public Opinion', '📊', dataTable([
      [`${cA.name} Public on ${cB.name}`, p.public_opinion_a_on_b],
      [`${cB.name} Public on ${cA.name}`, p.public_opinion_b_on_a],
    ]))}
    ${card('Soft Power & Culture', '✨', dataTable([
      ['Soft Power Influence', p.soft_power_influence],
      ['Cultural Stereotypes', p.cultural_stereotypes],
      ['Academic Discourse', p.academic_discourse],
    ]))}
  `;
}

function renderCompFuture(data) {
  const f = data.future || {};
  return `
    ${card('Trajectory', '🔮', dataTable([
      ['Overall Trajectory', f.trajectory],
      ['Trajectory Score Change', f.trajectory_score_change],
      ['Trade Growth Forecast', f.trade_growth_forecast],
      ['Tech Competition', f.tech_competition],
      ['Alliance Potential', f.alliance_potential],
      ['Climate Future', f.climate_cooperation_future],
    ]))}
    ${card('Strategic Goals', '🎯', listItems(f.strategic_goals, 'gold'))}
    ${card('Emerging Opportunities', '🌟', listItems(f.emerging_opportunities, 'teal'))}
    ${card('Potential Conflicts', '⚡', listItems(f.potential_conflicts, 'rose'))}
    ${card('Security Risks', '🔐', listItems(f.security_risks, 'rose'))}
    ${card('Diplomatic Challenges', '🗣', listItems(f.diplomatic_challenges, 'violet'))}
  `;
}
