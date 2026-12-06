/* All content for the site lives here.
   To add the story behind a paper, give it a  story: "..."  field (paragraphs separated by \n\n). Edit this file to add papers, abstracts or stories.
   Sources: Rishu's Academic CV (Dec 2026) and PubMed records for each DOI. */

window.SITE = {
  themes: [
    { id: "epilepsy", name: "Epilepsy & sleep", short: "Epilepsy" },
    { id: "immuno", name: "Neuroimmunology", short: "Neuroimmunology" },
    { id: "dementia", name: "Dementia & cognition", short: "Dementia" },
    { id: "stroke", name: "Stroke & neurocritical care", short: "Stroke" },
    { id: "headache", name: "Headache", short: "Headache" },
    { id: "movement", name: "Movement & neurodevelopment", short: "Movement" },
    { id: "other", name: "Beyond neurology", short: "Beyond neurology" }
  ],

  papers: [
    {
      slug: "glymphatic-epilepsy",
      highlight: 3,
      obj: "glymphatic",
      doi: "10.1016/j.yebeh.2026.111141",
      stats: [["15", "imaging studies pooled"], ["1,255", "participants"], ["−0.157", "mean drop in the DTI-ALPS index"]],
      theme: "epilepsy",
      year: 2026,
      first: true,
      type: "Systematic review & meta-analysis",
      title: "Glymphatic system dysfunction in epilepsy: a systematic review and meta-analysis",
      journal: "Epilepsy & Behavior",
      cite: "2026; 183: 111141",
      authors: "Raj R, Sharma A, Singhal A, Kansal B, Agarwal A, Bathla G, Nuthalapati P, Duggal, Ali",
      url: "https://doi.org/10.1016/j.yebeh.2026.111141",
      question: "The brain clears its metabolic waste through the glymphatic system. Does that clearance look impaired on MRI in people with epilepsy?",
      found: [
        "15 imaging studies pooled: 675 people with epilepsy and 580 healthy controls.",
        "The DTI-ALPS index, an indirect MRI measure of water diffusion along perivascular spaces, used as a proxy for glymphatic function, was lower in epilepsy (mean difference −0.157).",
        "Longer epilepsy duration was associated with a lower index (r = −0.39)."
      ],
      why: "DTI-ALPS could become an imaging marker of glymphatic dysfunction, but every study so far comes from East Asia. Longitudinal, multicentre work is the next step.",
      story: "I wanted to contribute to neuroimaging. Reading the literature, I saw that glymphatic dysfunction had already been described in Alzheimer's disease, Parkinson's disease and traumatic brain injury, and I kept asking myself one question: what about epilepsy?\n\nI was fortunate to work on it with Dr Girish Bathla, Professor of Radiology at Mayo Clinic, and Poojith Nuthalapati of Yale Neurology. Most of the data extraction happened during a hectic obstetrics and gynaecology rotation in medical school, in whatever free hours I could find.\n\nIt is also my first first-author paper.",
      context: "With Dr Girish Bathla (Radiology, Mayo Clinic) and the Altalib Lab, Department of Neurology, Yale School of Medicine. PROSPERO CRD420251275885."
    },
    {
      slug: "aria-anti-amyloid",
      highlight: 2,
      obj: "aria",
      doi: "10.1177/13872877261466097",
      stats: [["22", "randomised trials"], ["23,120", "participants"], ["7.9×", "odds of ARIA-E versus placebo"]],
      theme: "dementia",
      year: 2026,
      type: "Systematic review & network meta-analysis",
      title: "Comparative risk of amyloid-related imaging abnormalities with anti-amyloid-β monoclonal antibodies: a systematic review and penalized likelihood network meta-analysis of randomized trials",
      journal: "Journal of Alzheimer's Disease",
      cite: "2026; 113(1): 65–82",
      authors: "Sharma A, Suresh V, Kola P, Raj R, et al.",
      url: "https://doi.org/10.1177/13872877261466097",
      question: "The new anti-amyloid antibodies for Alzheimer's disease can cause brain swelling and micro-bleeds (ARIA). Which drugs carry the most risk, and for whom?",
      found: [
        "22 randomised trials, up to 23,120 participants.",
        "ARIA-E (oedema) in 6.8% and ARIA-H (haemorrhage) in 15.8% of treated patients.",
        "Donanemab and aducanumab carried the highest ARIA-E risk; APOE ε4 carriers had about twice the odds, more so in homozygotes."
      ],
      why: "Supports checking APOE genotype before treatment and tailoring MRI monitoring to the drug and the patient.",
      story: "This one was a roller coaster. We were almost done when a similar analysis appeared in Neurology, the green journal. Rather than shelve it, we went back in: we added brain atrophy as an outcome and moved to a penalized likelihood model that handles rare events better.\n\nThe paper went through a few journals before it found a home at the Journal of Alzheimer's Disease. The peer review was hard, but every round made it a little better.",
      context: "A penalized likelihood model was used because ARIA events are sparse in many trials."
    },
    {
      slug: "sleep-alzheimers",
      highlight: 1, // home page "Highlights": 1 shows first; mark new papers the same way
      obj: "sleep",
      doi: "10.1177/13872877261504983",
      stats: [["12", "randomised trials"], ["936", "participants"], ["6", "sleep outcomes compared"]],
      theme: "dementia",
      year: 2026,
      type: "Systematic review & meta-analysis",
      title: "Pharmacological and non-pharmacological management of sleep disturbances in Alzheimer's disease: a systematic review and meta-analysis",
      journal: "Journal of Alzheimer's Disease",
      cite: "2026",
      authors: "Sharma A, Raj R, Azmi MO, et al.",
      url: "https://doi.org/10.1177/13872877261504983",
      question: "Poor sleep is one of the hardest parts of Alzheimer's disease for patients and carers. Which treatments actually help?",
      found: [
        "12 randomised trials, 936 participants, six sleep outcomes compared.",
        "Walking, bright light therapy and the NITE-AD programme reduced night-time awakenings.",
        "Orexin receptor antagonists helped some outcomes; melatonin, trazodone and mirtazapine gave limited or inconsistent results."
      ],
      story: "This was one of the first papers I worked on. It began as part of a larger sleep series in which I looked at how well treatments for sleep problems work across Alzheimer's disease, Parkinson's disease, epilepsy and multiple sclerosis.\n\nFor Alzheimer's disease we went further and added a detailed systematic review alongside the network meta-analysis, so the paper could stand as a comprehensive guide to the evidence.",
      why: "Non-drug options may reasonably come first. Larger head-to-head trials are still needed."
    },
    {
      slug: "tranexamic-acid-sah",
      obj: "aneurysm",
      doi: "10.1016/j.jocn.2025.111303",
      theme: "stroke",
      year: 2025,
      type: "Network meta-analysis (letter)",
      title: "Comparative efficacy of tranexamic acid in aneurysmal subarachnoid hemorrhage: a network meta-analysis on rebleeding, mortality, and hydrocephalus",
      journal: "Journal of Clinical Neuroscience",
      cite: "2025; 137: 111303",
      authors: "Sharma A, Raj R, Suresh V",
      url: "https://doi.org/10.1016/j.jocn.2025.111303",
      question: "After an aneurysm bleeds, tranexamic acid is sometimes used to lower the risk of a second bleed before the aneurysm is secured. How do different regimens compare on rebleeding, death and hydrocephalus?",
      found: [],
      story: "I wrote this letter while I was still learning meta-analysis, and it doubled as practice. Another group had published a meta-analysis on tranexamic acid after aneurysmal subarachnoid haemorrhage; I built a network meta-analysis on top of it to extend their work, strengthen its conclusions and give the field more evidence to work with.",
      why: ""
    },
    {
      slug: "omega-3-epilepsy",
      obj: "omega",
      doi: "10.1016/j.seizure.2025.04.013",
      theme: "epilepsy",
      year: 2025,
      type: "Dose-response network meta-analysis (letter)",
      title: "Dose-specific impact of omega-3 fatty acid in epilepsy: evidence from a dose-responsive network meta-analysis",
      journal: "Seizure: European Journal of Epilepsy",
      cite: "2025; 130: 48",
      authors: "Sharma A, Raj R, Suresh V",
      url: "https://doi.org/10.1016/j.seizure.2025.04.013",
      question: "Omega-3 fatty acids have been trialled as add-on therapy in epilepsy. Does the dose change what they do for seizures?",
      found: [],
      why: ""
    },
    {
      slug: "vitamin-d-ms",
      obj: "myelin",
      doi: "10.1016/j.msard.2025.106614",
      theme: "immuno",
      year: 2025,
      type: "Network meta-analysis (letter)",
      title: "Network meta-analysis of vitamin D supplementation in multiple sclerosis",
      journal: "Multiple Sclerosis and Related Disorders",
      cite: "2025; 102: 106614",
      authors: "Sharma A, Raj R",
      url: "https://doi.org/10.1016/j.msard.2025.106614",
      question: "Low vitamin D is linked to the risk of developing MS and to disease activity. Comparing supplementation strategies across trials, which ones show an effect?",
      found: [],
      why: ""
    },
    {
      slug: "ms-fatigue",
      obj: "neuron",
      doi: "10.1016/j.msard.2025.106618",
      theme: "immuno",
      year: 2025,
      type: "Network meta-analysis",
      title: "Treatment comparisons for MS fatigue: a network meta-analysis in light of Toljan et al.'s findings",
      journal: "Multiple Sclerosis and Related Disorders",
      cite: "2025; 102: 106618",
      authors: "Sharma A, Raj R",
      url: "https://doi.org/10.1016/j.msard.2025.106618",
      question: "Fatigue is among the most disabling MS symptoms. Building on Toljan et al., how do the available treatments compare head to head?",
      found: [],
      why: ""
    },
    {
      slug: "migraine-correlation",
      obj: "correlation",
      doi: "10.1007/s10072-025-08202-x",
      theme: "headache",
      year: 2025,
      first: true,
      type: "Methods commentary (letter)",
      title: "Reconsidering correlation assumptions in meta-analyses of migraine prophylaxis",
      journal: "Neurological Sciences",
      cite: "2025; 46(8): 4069–4070",
      authors: "Raj R, Sharma A",
      url: "https://doi.org/10.1007/s10072-025-08202-x",
      question: "Meta-analyses of migraine prevention often have to assume how before-and-after measurements correlate. What happens to the conclusions when that assumption is wrong?",
      found: [],
      story: "I was stuck on another meta-analysis at the step where you have to choose the correlation coefficient, r, between baseline and follow-up measurements. Looking for guidance, I came across a published migraine meta-analysis that had assumed r = 0.9, and I wanted to understand why.\n\nDigging into that choice showed me the choice did not hold up, and this letter grew out of it. I learned more about meta-analysis methodology from this one question than from almost anything else.",
      why: ""
    },
    {
      slug: "bullous-pemphigoid-covid",
      obj: "blister",
      doi: "10.1186/s13256-025-05652-x",
      stats: [["50", "published cases reviewed"], ["64%", "after Pfizer-BioNTech"], ["21 days", "from booster to blisters"]],
      theme: "other",
      year: 2025,
      type: "Case report & systematic review",
      title: "Unraveling COVID-19 vaccination-induced bullous pemphigoid: a case report and review of the literature",
      journal: "Journal of Medical Case Reports",
      cite: "2025; 20: 1",
      authors: "Chandrasekaran S, Kamboj M, Baddepudi S, Raj R, Suresh C, Sanker V, Dave T, Wijenaike N",
      url: "https://doi.org/10.1186/s13256-025-05652-x",
      question: "A man in his 80s developed blistering skin lesions three weeks after a COVID-19 booster. How often has this autoimmune reaction been reported?",
      found: [
        "Biopsy and immunofluorescence confirmed bullous pemphigoid.",
        "The review found 50 reported cases after COVID-19 vaccination, most after Pfizer-BioNTech (64%).",
        "About half began after the first dose."
      ],
      why: "COVID-19 vaccines were given to billions of people in a short time, and they saved many lives. A rollout that large inevitably brings rare side effects to light that trials were too small to see. Careful case reports and pooled reviews like this one are how those signals get documented: they help clinicians recognise a vaccine-associated blistering rash early, treat it promptly, and keep the rare risk in proportion to the vaccines' overwhelming benefit."
    }
  ],

  /* Conference abstracts. Years and venues as listed in the CV. */
  meetings: [
    {
      name: "American Academy of Neurology Annual Meeting",
      short: "AAN",
      place: "Chicago, USA",
      year: 2026,
      items: [
        { theme: "immuno", code: "P7-1.005", title: "Efficacy and safety of IL-6 inhibitors in neuromyelitis optica spectrum disorder (NMOSD): a network meta-analysis", url: "https://doi.org/10.1212/WNL.0000000000216721" },
        { theme: "immuno", code: "P9-1.004", title: "Comparative efficacy of immunotherapies in MOG-IgG-associated disease: a frequentist graph-theoretical network meta-analysis", url: "https://doi.org/10.1212/WNL.0000000000217873" },
        { theme: "stroke", code: "P3-3.008", title: "Optimal amantadine dosing strategy for neurological and functional recovery in traumatic brain injury: a network meta-analysis", url: "https://doi.org/10.1212/WNL.0000000000216801" },
        { theme: "headache", code: "P10-15.013", title: "Comparative efficacy of atogepant formulations for migraine: a frequentist and Bayesian network meta-analysis", url: "https://doi.org/10.1212/WNL.0000000000215158" },
        { theme: "headache", code: "P10-15.005", title: "Network meta-analysis of eptinezumab and erenumab in chronic migraine with medication overuse headache", url: "https://doi.org/10.1212/WNL.0000000000212873" },
        { theme: "movement", code: "P3-17.016", title: "Efficacy and safety of CVT-301 in Parkinson's disease: a network meta-analysis", url: "https://www.neurology.org/doi/10.1212/WNL.0000000000216125" },
        { theme: "stroke", code: "P8-5.003", title: "Dose-specific effects of recombinant human prourokinase versus alteplase in acute ischaemic stroke: a network meta-analysis", url: "https://www.neurology.org/doi/10.1212/WNL.0000000000216781" },
        { theme: "dementia", code: "P3-13.008", title: "Drug-specific effects of GLP-1 receptor agonists on dementia risk: a network meta-analysis", url: "https://www.neurology.org/doi/10.1212/WNL.0000000000216715" }
      ]
    },
    {
      name: "American Headache Society Annual Scientific Meeting",
      short: "AHS",
      place: "USA",
      year: 2026,
      items: [
        { theme: "headache", code: "CP1", title: "Prevalence and phenotypes of headache after ischaemic stroke: a systematic review and meta-analysis", url: "https://headachejournal.onlinelibrary.wiley.com/doi/epdf/10.1111/head.70117" }
      ]
    },
    {
      name: "European Academy of Neurology Congress",
      short: "EAN",
      place: "Switzerland",
      year: 2026,
      items: [
        { theme: "movement", code: "EPV-0292", title: "Effectiveness of interventions for cognitive enhancement in Down syndrome: a network meta-analysis", url: "https://onlinelibrary.wiley.com/doi/10.1111/ene.70630" }
      ]
    },
    {
      name: "AHA International Stroke Conference",
      short: "ISC",
      place: "USA",
      year: 2025,
      items: [
        { theme: "stroke", title: "Safety and efficacy of intra-arterial thrombolysis after endovascular thrombectomy for large-vessel occlusion: a dose-wise network meta-analysis of randomised trials", url: "https://doi.org/10.1161/str.57.suppl_1.WP002" },
        { theme: "stroke", title: "Incidence and 5-year risk of cerebrovascular events and mortality in vertebrobasilar dolichoectasia: a Bayesian and classical meta-analysis", url: "https://doi.org/10.1161/str.57.suppl_1.TP379" }
      ]
    },
    {
      name: "American Heart Association Scientific Sessions",
      short: "AHA",
      place: "USA",
      year: 2024,
      items: [
        { theme: "stroke", code: "Abstract 4141299", title: "Cannabis use and cardiovascular evaluation of stroke and myocardial infarction risk", url: "https://www.ahajournals.org/doi/10.1161/circ.150.suppl_1.4141299" }
      ]
    },
    {
      name: "International Congress of Parkinson's Disease and Movement Disorders (MDS)",
      short: "MDS",
      place: "Philadelphia, USA",
      year: 2023,
      items: [
        { theme: "movement", title: "Evaluating pharmacological interventions for Friedreich ataxia: a network meta-analysis of randomised trials", url: "https://movementdisorders.onlinelibrary.wiley.com/doi/10.1002/mds.29954" }
      ]
    },
    {
      name: "European Academy of Neurology Congress",
      short: "EAN",
      place: "Helsinki, Finland",
      year: 2023,
      items: [
        { theme: "movement", title: "Efficacy of pharmacological interventions in fragile X syndrome: a network meta-analysis of randomised controlled trials", url: "https://onlinelibrary.wiley.com/doi/epdf/10.1111/ene.16340" }
      ]
    }
  ]
};
