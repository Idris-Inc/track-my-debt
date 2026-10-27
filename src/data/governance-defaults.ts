// ECD-inspired service descriptions adapted as reviewable ECF starter copy; no ECD staff or territorial claims.
export const governanceDefaults = [
  {
    slug: 'presidential', title: 'Ofisi ya Mwenyekiti', title_en: 'Presidential',
    eyebrow: 'Pamoja kwa utume', eyebrow_en: 'United for mission',
    text: 'Uongozi wa kiroho, ushirikiano na mwelekeo wa utume.', text_en: 'Spiritual leadership, collaboration and mission direction.',
    roleText: 'Kutoa mwongozo wa kiroho na kiutawala, kuendeleza viongozi na kusaidia mipango ya kimkakati ya kanisa.',
    roleText_en: 'Provide spiritual and administrative guidance, develop leaders and support the church’s strategic planning.',
    aboutText: 'Ofisi ya mwenyekiti inahimiza umoja, ushirikiano na huduma inayomweka Kristo mbele. Inasaidia viongozi na makanisa kufanya kazi pamoja kwa ajili ya utume.',
    aboutText_en: 'The presidential office encourages unity, collaboration and Christ-centred service. It supports leaders and congregations in working together for mission.',
    functionsText: `Uongozi wa kiroho na ushauri
Mipango ya kimkakati na maendeleo ya viongozi
Uratibu wa kamati na huduma
Uinjilisti na ushirikiano wa makanisa`,
    functionsText_en: `Spiritual leadership and counsel
Strategic planning and leadership development
Committee and ministry coordination
Evangelism and cooperation among churches`,
  },
  {
    slug: 'secretariat', title: 'Ukatibu', title_en: 'Secretariat',
    eyebrow: 'Uaminifu katika huduma', eyebrow_en: 'Diligent in service',
    text: 'Kumbukumbu, uratibu na huduma yenye uwajibikaji.', text_en: 'Records, coordination and accountable service.',
    roleText: 'Kusaidia sera za kanisa, utume, mahusiano ya watumishi, shughuli za kiutawala, miradi na rasilimali.',
    roleText_en: 'Support church policies, mission, human relations, administrative operations, special initiatives and resources.',
    aboutText: 'Ukatibu unasaidia utunzaji sahihi wa kumbukumbu, takwimu na uratibu wa kiutawala. Huduma hii inahitaji faragha, uadilifu, heshima na mawasiliano ya wazi.',
    aboutText_en: 'The secretariat supports accurate records, statistics and administrative coordination. This service calls for privacy, integrity, respect and clear communication.',
    functionsText: `Utunzaji wa kumbukumbu na takwimu
Uratibu wa sera na shughuli za kiutawala
Uadilifu, usiri na uwajibikaji
Malezi na ufuatiliaji wa washiriki wapya`,
    functionsText_en: `Records and statistics
Policy and administrative coordination
Integrity, confidentiality and accountability
Nurture and follow-up of new members`,
  },
  {
    slug: 'treasury', title: 'Hazina', title_en: 'Treasury',
    eyebrow: 'Uwakili wenye uaminifu', eyebrow_en: 'Faithful stewardship',
    text: 'Utunzaji wa rasilimali kwa uwazi na uwajibikaji.', text_en: 'Caring for resources with transparency and accountability.',
    roleText: 'Kusaidia usimamizi wa fedha na rasilimali kwa uwajibikaji, uwazi na uadilifu ili kuendeleza utume wa kanisa.',
    roleText_en: 'Support responsible, transparent and ethical financial and resource management to advance the church’s mission.',
    aboutText: 'Hazina inazingatia fedha kama amana takatifu. Uwakili wa kibiblia unahimiza matumizi yenye hekima na utunzaji wa rasilimali zilizokabidhiwa kwa kanisa.',
    aboutText_en: 'Treasury regards funds as a sacred trust. Biblical stewardship encourages wise use and faithful care of the resources entrusted to the church.',
    functionsText: `Uongozi wa fedha na bajeti
Udhibiti wa ndani na utunzaji wa fedha
Mafunzo ya usimamizi wa fedha
Taarifa za fedha na msaada wa ukaguzi
Uwazi, uwajibikaji na ushiriki katika utume`,
    functionsText_en: `Financial leadership and budgeting
Internal controls and safeguarding funds
Financial management training
Financial reporting and audit support
Transparency, accountability and participation in mission`,
  },
].map(data => ({
  serveTitle: 'Jinsi tunavyohudumu', serveTitle_en: 'How we serve', roleTitle: 'Wajibu wetu', roleTitle_en: 'Our role',
  aboutTitle: 'Kuhusu ofisi', aboutTitle_en: 'About the office', functionsTitle: 'Majukumu muhimu', functionsTitle_en: 'Key functions',
  teamTitle: 'Viongozi wa ofisi', teamTitle_en: 'Office leadership', image: '', body: '', ...data,
}));