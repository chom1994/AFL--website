/* Research teams: names under each project, full details in a panel. Each entry: name, post, department, institution, short institution. */
{
const UKMD = ['Faculty of Dentistry', 'Universiti Kebangsaan Malaysia', 'UKM'];
const POP = ['Centre of Population Oral Health and Clinical Prevention Studies, Faculty of Dentistry', 'Universiti Teknologi MARA', 'UiTM'], NAWWAL = ['Dr. Nawwal Alwani Mohd Radzi', '', ...POP], BUDI = ['Assoc. Prof. Dr. Budi Aslinie Md Sabri', '', ...POP];
const TEAM = {
  xai: ['Explainable caries risk', [
    ['Assoc. Prof. Dr. Ahmad Shuhud Irfani Bin Zakaria', '', ...UKMD], ['Dr. Siti Nuramanina Abdul Shukor', '', ...UKMD],
    ['Ts. Dr. Mohd Nor Akmal Khalid', '', 'Faculty of Information Science and Technology', 'Universiti Kebangsaan Malaysia', 'UKM'],
    ['Prof. Dr. Tuti Ningseh binti Mohd Dom', '', ...UKMD], ['Dr. Ahmad Azhar bin Misran', '', 'Department of Restorative Dentistry, Faculty of Dentistry', 'Universiti Kebangsaan Malaysia', 'UKM'],
    ['Prof. James Field', '', 'School of Dentistry', 'Cardiff University, United Kingdom', 'Cardiff'],
    ['Assoc. Prof. Ts. Dr. Aznul Qalid Md Sabri', '', 'Department of Artificial Intelligence, Faculty of Computer Science and Information Technology', 'Universiti Malaya', 'UM']]],
  prebunk: ['Prebunking', [
    ['Dr. Maizatin Fitrah', 'Postgraduate student, cohort 2026/2030', 'Dental public health', 'Universiti Kebangsaan Malaysia', 'UKM'],
    ['Assoc. Prof. Dr. Tanti Irawati Rosli', '', 'Department of Family Oral Health, Faculty of Dentistry', 'Universiti Kebangsaan Malaysia', 'UKM'],
    ['Dr. Hooi Min Lim', 'Senior Lecturer; Head, Clinical Facilities Unit, Research Facilities Centre; Deputy Head, Research Management Unit', 'Department of Primary Care Medicine, Faculty of Medicine', 'Universiti Malaya', 'UM'],
    ['Dr. Lim Wern Han', '', 'School of Information Technology', 'Monash University Malaysia', 'Monash']]],
  critic: ['AI patients', [
    ['Dr. David Wei Dai', 'Associate Professor in Professional Communication', 'International Centre for Intercultural Studies, UCL Institute of Education', 'University College London, United Kingdom', 'UCL'],
    ['Dr. Anwar Farhan bin Mohamad Marzaini', '', 'Department of Curriculum and Instructional Technology, Faculty of Education', 'Universiti Malaya', 'UM']]],
  /* authors and departments as printed in the paper */
  evaluation: ['1Care for 1Malaysia', [
    ['Fadhli Rusli', '', 'Department of Periodontology and Community Oral Health, Faculty of Dentistry', 'Universiti Sains Islam Malaysia', 'USIM'], NAWWAL, BUDI,
    ['Jonathan Filippon', '', 'Centre for Public Health and Policy, Wolfson Institute of Population Health', 'Queen Mary University of London, United Kingdom', 'QMUL']]]
};
const $ = id => document.getElementById(id), title = /^(Assoc\. Prof\.|Prof\.|Ts\.|Dr\.)\s*/, bare = n => { while (title.test(n)) n = n.replace(title, ''); return n; };
const initials = n => { const w = bare(n).split(' ').filter(x => !/^(bin|binti)$/i.test(x)); return w[0][0] + (w[1] ? w[1][0] : ''); }, tone = { UKM: '#5b9dff', UM: '#ffc24b', Cardiff: '#ff7a66', Monash: '#a78bfa', UCL: '#f472b6', UiTM: '#a78bfa', USIM: '#5fd0f3', QMUL: '#ff7a66' };
const face = p => `<i class="face" style="--k:${tone[p[4]]}" aria-hidden="true">${initials(p[0])}</i>`;
for (const [id, [name, people]] of Object.entries(TEAM)) {
  const note = $(id).querySelector(':scope>.note');
  note.insertAdjacentHTML('beforebegin', `<button type="button" class="card crew" data-team="${id}" aria-haspopup="dialog" aria-label="Research team for ${name}, ${people.length} people"><span class="crewh">${ic('users')}Research team</span>${people.map(p => `<span class="who1">${face(p)}<span>${p[0].replace('Assoc. Prof. ', 'AP ')}<small>${p[4]}</small></span></span>`).join('')}</button>`);
}
const D = $('team');
document.addEventListener('click', e => { const b = e.target.closest('.crew'); if (!b) return; const [name, people] = TEAM[b.dataset.team]; $('tm-t').textContent = name; $('tm-l').innerHTML = people.map(p => `<li>${face(p)}<div><b>${p[0]}</b>${p[1] ? `<p>${p[1]}</p>` : ''}<p>${p[2]}</p><p class="uni">${ic('school')}${p[3]}</p></div></li>`).join(''); D.showModal(); $('tm-l').scrollTop = 0; });
$('tm-x').onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close(); };
}
