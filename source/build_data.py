import json, re, hashlib

rows = json.load(open('/home/claude/docx_rows.json'))
docx = {r[0]: dict(use=r[1], ind=r[2], moa=r[3], se=r[4], ci=r[5]) for r in rows}
# docx has stray quotes in names like Ringer's lactate
fixed = {}
for k, v in docx.items():
    fixed[k.replace('"', "'")] = v
docx = fixed

CATS = {
 'PF': ('Pain & Fever', 'A', '#e11d48'), 'MS': ('Muscle, Joint & Gout', 'A', '#f97316'),
 'AB': ('Antibiotics', 'B', '#2563eb'), 'AF': ('Antifungals', 'B', '#7c3aed'), 'AV': ('Antivirals & HIV', 'B', '#0891b2'), 'TB': ('Tuberculosis & Leprosy', 'B', '#4f46e5'),
 'CV': ('Heart & Blood Pressure', 'C', '#dc2626'), 'BL': ('Blood & Anticoagulants', 'C', '#be123c'),
 'DM': ('Diabetes', 'D', '#0d9488'), 'HW': ('Hormones & Women\'s Health', 'D', '#db2777'),
 'GI': ('Digestive Health', 'E', '#16a34a'), 'RA': ('Respiratory & Allergy', 'E', '#0ea5e9'), 'CC': ('Cough & Cold', 'A', '#65a30d'),
 'NP': ('Brain & Mental Health', 'F', '#9333ea'), 'AN': ('Anesthesia & Hospital', 'F', '#475569'), 'IV': ('IV Fluids & Emergency', 'F', '#0369a1'), 'ON': ('Oncology & Immunology', 'F', '#a21caf'),
 'MA': ('Antimalarials', 'G', '#ea580c'), 'AP': ('Antiparasitic', 'G', '#ca8a04'), 'VX': ('Vaccines (Cold Chain)', 'G', '#06b6d4'),
 'VT': ('Vitamins & Supplements', 'H', '#f59e0b'), 'SK': ('Skin & Antiseptics', 'H', '#14b8a6'), 'EE': ('Eye, Ear & Nose', 'H', '#3b82f6'), 'HB': ('Herbal & Wellness', 'H', '#84cc16'), 'SP': ('Medical Supplies', 'H', '#64748b'),
}
SECTIONS = {
 'A': 'Pain, Cold & Flu', 'B': 'Anti-Infectives', 'C': 'Heart & Blood', 'D': 'Diabetes & Hormones',
 'E': 'Digestive & Respiratory', 'F': 'Brain, Anesthesia & Emergency', 'G': 'Malaria, Parasites & Vaccines', 'H': 'Vitamins, Skin & Wellness',
}
CAT_ORDER = list(CATS.keys())

SHOW_FORM = {'Injection', 'Syrup', 'Suspension', 'Cream', 'Ointment', 'Gel', 'Lotion', 'Solution', 'Eye drops', 'Nasal drops', 'Inhaler', 'Suppository', 'Pessary', 'Oil', 'Drops'}
UNIT = {'Tablet': 'strip of 10', 'Capsule': 'strip of 10', 'Syrup': 'bottle', 'Suspension': 'bottle', 'Solution': 'bottle', 'Lotion': 'bottle', 'Eye drops': 'bottle',
        'Nasal drops': 'bottle', 'Drops': 'bottle', 'Oil': 'bottle', 'Injection': 'vial / ampoule', 'Cream': 'tube', 'Ointment': 'tube', 'Gel': 'tube', 'Inhaler': 'inhaler',
        'Vaccine': 'vial', 'IV fluid': 'bag', 'Powder': 'sachet', 'Gas': 'cylinder', 'Suppository': 'pack', 'Pessary': 'pack', 'Implant': 'implant', 'Lozenge': 'pack',
        'Effervescent tablet': 'tube of 10', 'Tea bags': 'box'}
GENERIC_MAKERS = ['EPHARM (Ethiopia)', 'Cadila Pharmaceuticals (Ethiopia)', 'Julphar', 'Sun Pharma', 'Cipla', 'Hikma', 'Aurobindo', 'Zydus', 'Macleods', 'Emcure', 'Lupin', 'Beximco']
BRAND_MFR = {
 'Panadol': 'GSK', 'Panadol Extra': 'GSK', 'Calpol': 'Johnson & Johnson', 'Brufen': 'Abbott', 'Nurofen': 'Reckitt', 'Voltaren': 'Novartis', 'Voltaren Emulgel': 'Novartis', 'Augmentin': 'GSK', 'Amoxil': 'GSK', 'Amoxil DT': 'GSK',
 'Flagyl': 'Sanofi', 'Coartem': 'Novartis', 'Ventolin': 'GSK', 'Zithromax': 'Pfizer', 'Cipro': 'Bayer', 'Glucophage': 'Merck', 'Norvasc': 'Pfizer', 'Lipitor': 'Pfizer',
 'Zyrtec': 'UCB', 'Losec': 'AstraZeneca', 'Lasix': 'Sanofi', 'Bactrim': 'Roche', 'Aspirin': 'Bayer', 'Cardiprin': 'Reckitt', 'Zentel': 'GSK', 'Maalox': 'Sanofi', 'Vermox': 'Janssen', 'Imodium': 'Janssen',
 'Piriton': 'GSK', 'Concor': 'Merck', 'Dulcolax': 'Sanofi', 'Buscopan': 'Sanofi', 'Duphalac': 'Abbott', 'Tegretol': 'Novartis', 'Valium': 'Roche', 'Plavix': 'Sanofi', 'Canesten': 'Bayer', 'Rocephin': 'Roche',
 'Diflucan': 'Pfizer', 'Lanoxin': 'Aspen', 'Tivicay': 'ViiV Healthcare', 'Motilium': 'Janssen', 'Clexane': 'Sanofi', 'Microgynon': 'Bayer', 'Implanon': 'MSD', 'Keppra': 'UCB', 'Tavanic': 'Sanofi',
 'Postinor-2': 'Gedeon Richter', 'Eltroxin': 'Aspen', 'Zofran': 'Novartis', 'Tamiflu': 'Roche', 'Syntocinon': 'Novartis', 'Zocor': 'MSD', 'Cozaar': 'MSD', 'Epilim': 'Sanofi', 'Aldactone': 'Pfizer', 'Lamisil': 'Novartis',
 'Betaloc': 'AstraZeneca', 'Risperdal': 'Janssen', 'Inderal': 'AstraZeneca', 'Phenergan': 'Sanofi', 'Senokot': 'Reckitt', 'Xylocaine': 'AstraZeneca', 'Ponstan': 'Pfizer', 'Naprosyn': 'Roche', 'Zinnat': 'GSK',
 'Nizoral': 'Janssen', 'Daktarin': 'Janssen', 'Valtrex': 'GSK', 'Zovirax': 'GSK', 'Zestril': 'AstraZeneca', 'Tritace': 'Sanofi', 'Diovan': 'Novartis', 'Micardis': 'Boehringer Ingelheim', 'Crestor': 'AstraZeneca',
 'Xarelto': 'Bayer', 'Amaryl': 'Sanofi', 'Januvia': 'MSD', 'Lantus': 'Sanofi', 'Humulin': 'Eli Lilly', 'Nexium': 'AstraZeneca', 'Gaviscon': 'Reckitt', 'Pulmicort': 'AstraZeneca', 'Singulair': 'MSD',
 'Claritin': 'Bayer', 'Telfast': 'Sanofi', 'Mucosolvan': 'Boehringer Ingelheim', 'Bisolvon': 'Boehringer Ingelheim', 'Benylin DM': 'Johnson & Johnson', 'Benylin': 'Johnson & Johnson', 'Fluimucil': 'Zambon', 'Actifed': 'GSK',
 'Strepsils': 'Reckitt', 'Vicks VapoRub': 'P&G', 'Neurontin': 'Pfizer', 'Lyrica': 'Pfizer', 'Zoloft': 'Pfizer', 'Lexapro': 'Lundbeck', 'Zyprexa': 'Eli Lilly', 'Sinemet': 'MSD', 'Stugeron': 'Janssen',
 'Serc': 'Abbott', 'Dramamine': 'Prestige', 'Imigran': 'GSK', 'Celin': 'GSK', 'Centrum': 'Pfizer', 'Caltrate': 'Pfizer', 'Seven Seas': 'Merck', 'Betnovate': 'GSK', 'Dermovate': 'GSK', 'Vaseline': 'Unilever',
 'Fucidin': 'LEO Pharma', 'Bactroban': 'GSK', 'Panoxyl': 'Stiefel', 'Dettol': 'Reckitt', 'Cetaphil': 'Galderma', 'Ciloxan': 'Alcon', 'Refresh Tears': 'Allergan', 'Maxidex': 'Alcon', 'Tiger Balm': 'Haw Par',
 'Omron': 'Omron Healthcare', 'Accu-Chek': 'Roche', 'Contec': 'Contec Medical', 'Band-Aid': 'Johnson & Johnson', 'BD': 'Becton Dickinson', 'Purell': 'GOJO', 'Clearblue': 'SPD Swiss', 'SD Bioline': 'Abbott',
 'Trust': 'Ethio Condom Supply', 'Always': 'P&G', 'Engerix-B': 'GSK', 'Gardasil': 'MSD', 'Verorab': 'Sanofi Pasteur', 'Rotarix': 'GSK', 'Prevenar': 'Pfizer', 'Eurartesim': 'Sigma-Tau', 'Coarsucam': 'Sanofi',
 'Klacid': 'Abbott', 'Dalacin C': 'Pfizer', 'Suprax': 'Lupin', 'Vibramycin': 'Pfizer', 'Clomid': 'Sanofi', 'Isordil': 'Pfizer', 'Isoptin': 'Abbott', 'Adalat': 'Bayer', 'Daonil': 'Sanofi', 'Diamicron': 'Servier',
 'Marcaine': 'Pfizer', 'Anectine': 'Sandoz', 'Narcan': 'Emergent', 'Levophed': 'Hospira', 'Diprivan': 'AstraZeneca', 'Meronem': 'Pfizer', 'Tienam': 'MSD', 'Zyvox': 'Pfizer', 'Avelox': 'Bayer', 'Macrobid': 'Procter & Gamble',
 'Fasigyn': 'Pfizer', 'Tarivid': 'Sanofi', 'Epanutin': 'Pfizer', 'Marevan': 'Takeda', 'Konakion': 'Roche', 'Prozac': 'Eli Lilly', 'Modecate': 'Sanofi', 'Serenace': 'Aspen', 'Solu-Cortef': 'Pfizer',
 'Celestone': 'MSD', 'Tramal': 'Grunenthal', 'Toradol': 'Roche', 'Indocid': 'MSD', 'Stromectol': 'MSD', 'Lyclear': 'Omega Pharma', 'Biltricide': 'Bayer', 'Atrovent': 'Boehringer Ingelheim', 'Becotide': 'GSK',
 'Feosol': 'GSK', 'Hibitane': 'Mölnlycke', 'Priadel': 'Sanofi', 'Rifadin': 'Sanofi', 'Rivotril': 'Roche', 'Ativan': 'Pfizer', 'Artane': 'Pfizer', 'Viread': 'Gilead', 'Retrovir': 'ViiV Healthcare', 'Kaletra': 'AbbVie',
 'Cytotec': 'Pfizer', 'Depo-Provera': 'Pfizer', 'Maxolon': 'Sanofi', 'Dormicum': 'Roche', 'Cyklokapron': 'Pfizer', 'Fansidar': 'Roche', 'Nolvadex': 'AstraZeneca', 'Timoptic': 'MSD', 'Arcoxia': 'MSD', 'Celebrex': 'Pfizer',
 'Colcrys': 'Takeda', 'Feldene': 'Pfizer', 'Mobic': 'Boehringer Ingelheim', 'Duricef': 'Bristol-Myers Squibb', 'Noroxin': 'MSD', 'Keflex': 'Eli Lilly', 'Tetracyn': 'Pfizer', 'Ampiclox': 'GSK', 'Hyzaar': 'MSD',
 'Imdur': 'AstraZeneca', 'Natrilix': 'Servier', 'Glucovance': 'Merck', 'Actos': 'Takeda', 'Duphaston': 'Abbott', 'Femara': 'Novartis', 'Pantocid': 'Sun Pharma', 'Pepcid': 'Merck', 'Espumisan': 'Berlin-Chemie',
 'Colofac': 'Abbott', 'Carafate': 'Allergan', 'Periactin': 'MSD', 'Becosules': 'Pfizer', 'Evion': 'Merck', 'Omacor': 'Pronova', 'Mag-Ox': 'Blaine', 'Pediavit': 'Ethio Nutrition (demo)', 'Chloromycetin': 'Pfizer',
 'Garamycin': 'MSD', 'Salin': 'Ethio Nutrition (demo)', 'Cortizone': 'Bayer', 'H2O2': 'Local Chemicals (demo)', 'Spirit': 'Local Chemicals (demo)', 'Zinc Oxide': 'Local Chemicals (demo)', 'Calamine': 'Local Chemicals (demo)',
 'Whitfield': 'Local Chemicals (demo)', 'Herbal': 'Ethio Herbal Wellness (demo)', 'Surgical': 'MedSafe (demo)', 'Nitrile': 'MedSafe (demo)', 'Crepe': 'MedSafe (demo)', 'Gauze': 'MedSafe (demo)', 'Cotton': 'MedSafe (demo)',
 'Bio-Lac': 'Biocare (demo)', 'Glycerin': 'Local Chemicals (demo)', 'Cold and Flu': 'EPHARM (Ethiopia)', 'Haemoton': 'Julphar', 'Adrenaline': 'Hikma', 'Hartmann\'s': 'Baxter', 'TT': 'Serum Institute', 'Calpol ': 'Johnson & Johnson',
 'Aspirin ': 'Bayer'
}
POP_BOOST = {
 'Paracetamol 500mg': 10, 'Amoxicillin 500mg': 9, 'Ibuprofen 400mg': 8, 'Metronidazole 500mg': 8, 'Oral Rehydration Salts (ORS) Sachet 20.5g': 8, 'Cetirizine 10mg': 8, 'Omeprazole 20mg': 7, 'Vitamin C 500mg': 8,
 'Diclofenac 50mg': 7, 'Artemether-lumefantrine 20/120mg': 7, 'Amlodipine 5mg': 6, 'Metformin 500mg': 6, 'Ciprofloxacin 500mg': 7, 'Azithromycin 500mg': 7, 'Albendazole 400mg': 7, 'Mebendazole 100mg': 6,
 'Chlorpheniramine 4mg': 6, 'Aspirin 300mg': 6, 'Cold and flu relief 500/2/5mg': 8, 'Folic acid 5mg': 6, 'Ferrous sulfate 200mg': 6, 'Loperamide 2mg': 6, 'Multivitamin and minerals Pack of 30': 6,
 'Vitamin B-complex Strip of 10': 6, 'Zinc sulfate 20mg dispersible': 6, 'Co-trimoxazole 480mg': 6, 'Paracetamol 120mg/5ml 100ml Syrup': 7, 'Amoxicillin 250mg/5ml 100ml Suspension': 7, 'Ibuprofen 200mg': 6,
 'Adhesive plasters Assorted, 100 pcs': 5, 'Hand sanitizer 250ml Gel': 5, 'Condoms 3-pack': 6, 'Pregnancy test strip hCG urine test': 6, 'Surgical face masks 3-ply, 50 pcs': 5, 'Loratadine 10mg': 6, 'Ambroxol 30mg/5ml 100ml Syrup': 6,
 'Hyoscine butylbromide 10mg': 6, 'Cotton wool 100g': 5, 'Salbutamol Inhaler 100mcg/dose': 6, 'Hydrocortisone 1% 15g Cream': 6, 'Digital thermometer Oral/axillary': 5, 'Ranitidine': 1, 'Dextromethorphan 15mg/5ml 100ml Syrup': 5,
 'Tramadol 50mg': 4, 'Levonorgestrel Emergency Contraceptive 1.5mg': 6, 'Vitamin B12 (Cyanocobalamin) 1000mcg/ml Injection': 5, 'Clotrimazole 1% 20g Cream': 6, 'Doxycycline 100mg': 5, 'Cefixime 400mg': 5,
}
CAT_POP = {'PF': 6, 'MS': 4, 'AB': 5, 'AF': 3, 'AV': 2, 'TB': 1, 'CV': 4, 'BL': 3, 'DM': 4, 'HW': 3, 'GI': 5, 'RA': 5, 'CC': 6, 'NP': 3, 'AN': 1, 'IV': 2, 'ON': 1, 'MA': 4, 'AP': 4, 'VX': 1, 'VT': 5, 'SK': 4, 'EE': 3, 'HB': 3, 'SP': 4}


def make_name(display, strength, form):
    n = display
    if strength and strength != '—':
        n += ' ' + strength
    if form in SHOW_FORM and form.lower() not in display.lower():
        n += ' ' + form
    return n


def mfr_for(brand, key):
    if brand in BRAND_MFR:
        return BRAND_MFR[brand]
    h = int(hashlib.md5(key.encode()).hexdigest(), 16)
    return GENERIC_MAKERS[h % len(GENERIC_MAKERS)]


items = []
for line in open('/home/claude/build/meta_docx.txt', encoding='utf8').read().strip().split('\n'):
    k, disp, form, st, rx, price, brand, cat = line.split('|')
    info = docx.get(k)
    assert info, 'missing docx info for ' + k
    disp = disp or re.sub(r'\s*\(.*?\)\s*$', '', k)
    items.append(dict(key=k, display=disp, generic=k, form=form, s=st, rx=int(rx), p=float(price), brand=brand, c=cat, **info))

for line in open('/home/claude/build/meta_extra.txt', encoding='utf8').read().strip().split('\n'):
    f = line.split('|')
    disp, gen, form, st, rx, price, brand, cat = f[:8]
    rest = f[8:]
    if rest[0].startswith('@'):
        info = docx[rest[0][1:]]
    else:
        assert len(rest) == 5, (line, len(rest))
        info = dict(use=rest[0], ind=rest[1], moa=rest[2], se=rest[3], ci=rest[4])
    items.append(dict(key=disp, display=disp, generic=gen, form=form, s=st, rx=int(rx), p=float(price), brand=brand, c=cat, **info))

out = []
names = set()
for it in items:
    name = make_name(it['display'], it['s'], it['form'])
    assert name not in names, 'duplicate ' + name
    names.add(name)
    brand = it['brand']
    mf = mfr_for(brand, name)
    shown_brand = brand if brand else mf + ' Generic'
    pop = POP_BOOST.get(name, CAT_POP[it['c']])
    ind = it['ind']
    desc = ind.split(';')[0]
    if len(desc) > 96:
        desc = desc[:93].rsplit(' ', 1)[0] + '…'
    out.append(dict(n=name, g=it['generic'], b=shown_brand, c=it['c'], f=it['form'], s=it['s'], rx=it['rx'], p=it['p'], u=it['use'], i=ind, m=it['moa'], se=it['se'], ci=it['ci'],
                    pop=pop, mf=mf, un=UNIT.get(it['form'], 'unit'), d=desc))

out.sort(key=lambda x: x['n'].lower())
for i, o in enumerate(out):
    o['id'] = 'MED-%04d' % (i + 1)

# shelf placement: spread items over 4 racks, evenly across shelves/columns (front bin first)
bysec = {}
for o in out:
    bysec.setdefault(CATS[o['c']][1], []).append(o)
taken = {}
def slot_loc(sec, rack, s, m):
    # m = number of items in this rack; use front bin only when it fits, else both bins
    if m <= 30:
        p = int(s * 30 / m); bin_ = 1
    else:
        p = int(s * 60 / m); bin_ = p % 2 + 1; p //= 2
    shelf = p % 5 + 1; col = p // 5 + 1
    return [sec, rack, shelf, col, bin_]
for sec, lst in bysec.items():
    lst.sort(key=lambda o: (CAT_ORDER.index(o['c']), o['n'].lower()))
    n = len(lst); per = -(-n // 4)
    for idx, o in enumerate(lst):
        rack = idx // per; k = idx % per
        m = min(per, n - rack * per)
        o['loc'] = slot_loc(sec, rack + 1, k, m)
        taken[tuple(o['loc'])] = o
# Showcase: Paracetamol 500mg at A / Rack 02 / Shelf 03 / Col 04 / Bin 02 (front bin 01 left free so it stays visible)
para = next(o for o in out if o['n'] == 'Paracetamol 500mg')
t_bin2 = ('A', 2, 3, 4, 2); t_bin1 = ('A', 2, 3, 4, 1)
old_para = tuple(para['loc']); taken.pop(old_para, None)
def free_slot(sec):
    for r in range(1, 5):
        for sh in range(1, 6):
            for c in range(1, 7):
                if (sec, r, sh, c, 1) not in taken and (sec, r, sh, c, 2) not in taken:
                    return [sec, r, sh, c, 1]
for tgt in (t_bin1, t_bin2):
    occ = taken.pop(tgt, None)
    if occ is not None and occ is not para:
        occ['loc'] = free_slot('A'); taken[tuple(occ['loc'])] = occ
para['loc'] = list(t_bin2); taken[t_bin2] = para

# print stats
from collections import Counter
print('total', len(out))
print(Counter(CATS[o['c']][1] for o in out))
print(Counter(o['c'] for o in out))

js = []
js.append('/* PHARMA SMART - Demonstration medicine catalogue. All stock, prices and locations are fictional demo data. */')
js.append('const SECTIONS = ' + json.dumps({k: v for k, v in SECTIONS.items()}, ensure_ascii=False) + ';')
js.append('const CATS = ' + json.dumps({k: dict(name=v[0], sec=v[1], color=v[2]) for k, v in CATS.items()}, ensure_ascii=False) + ';')
js.append('const CATALOG = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';')
open('/home/claude/build/data_catalog.js', 'w', encoding='utf8').write('\n'.join(js) + '\n')
import os
print(os.path.getsize('/home/claude/build/data_catalog.js') // 1024, 'KB')
