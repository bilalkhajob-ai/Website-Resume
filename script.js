import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { initVisionBioChamber } from './vision-lab.js?v=20261229c';

/* =========================================================
   1. 6-Language i18n Dictionary (EN · FR · KO · JA · ZH · YUE)
      Zero em-dashes, zero en-dashes, human copy throughout.
   ========================================================= */
const I18N = {
  en: {
    navCanvas: 'Canvas',
    navWork: 'Work',
    navLab: 'Lab',
    navAbout: 'About',
    navContact: 'Contact',
    heroLeft: 'Vision & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      "<strong>Bilal Khafifi Azzaoui.</strong> Master's student in Vision &amp; Intelligent Machines in Paris. Focused on OOP (C++, Python), AI and computer vision applied to cosmetics. Heading to South Korea in 2028.",
    workLabel: 'SELECTED WORK & ARCHIVE · 08',
    workHeading: 'Projects &amp; <em>Cosmetics Lab</em>',
    filterAll: 'All (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: 'Beauty Lab (2)',
    filterData: 'Data Science (4)',
    openCanvas: 'Open 2D Canvas ↗',
    openNotes: 'Open notes ↗',
    cvShort: 'CV',
    labKicker: 'INTERACTIVE 3D SPECIMEN · THREE.JS BLOOM STUDIO',
    labHeading: 'Cosmetics &amp; <em>Vision Lab</em>',
    labPill0: '01 Camellia CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 INCI OCR',
    labSpecs: [
      { metric: 'CAM-01 · SEGMENTATION 98.4%', title: 'Camellia Botanical Segmentation', note: 'Real time pixel contour tracking of botanical extract emulsions and cellular light scattering inside an optical glass chamber.' },
      { metric: 'ITA-02 · ΔE2000 < 0.9 · D65', title: 'CIE Lab Skin Colorimetry', note: 'Lighting invariant skin tone calibration sphere measuring L*a*b* coordinates and ITA° angles across diverse complexions.' },
      { metric: 'INC-03 · OCR CONF 99.1%', title: 'K-Beauty INCI Molecular Vision', note: 'Packaging OCR and active ingredient parser decoding niacinamide, centella, and peptide complexes in real time.' },
    ],
    bgLabel: 'BACKGROUND',
    aboutTitle: 'Software craft meets <em>beauty tech.</em>',
    aboutIntro:
      'After a Bachelor of Science (B.Sc.) in Data Science and two internships inside French cosmetics companies, I joined the M1 Vision & Intelligent Machines (VMI) program at Université Paris Cité. I build clean object oriented software in C++ and Python, design my own apps, and work on computer vision applied to skin and cosmetics.',
    dateSeon: '2026 · Present',
    titleSeon: 'SEON (선) · Founder',
    seonLink: 'Visit SEON ↗',
    expSeon:
      'Founder and developer of SEON, a minimalist Korean inspired focus app built natively for iPhone and Mac in Swift and SwiftUI (60 tick chronograph, 16 week habits, reminders, Live Activities, and 10,000 hour pace).',
    dateVmi: 'Sep 2026 to Jun 2027',
    titleVmi: 'Université Paris Cité · M1 VMI',
    expVmi:
      'Master 1 Computer Science, Vision & Intelligent Machines track. Computer Vision, Pattern Recognition, Signal & Image Processing, OOP in C++ & Python. Preparing an M2 exchange and a 2028 internship in South Korea.',
    dateFleurance: 'Jun to Sep 2026',
    titleFleurance: 'Fleurance Nature · Internship (Paris)',
    expFleurance:
      'Data & Power BI Consultant Intern in organic cosmetics. Migrated commercial reporting from Excel to Power BI on top of Sage X3 ERP, audited star schema reliability and built DAX KPIs.',
    dateRocher: 'Apr to Jul 2025',
    titleRocher: 'Groupe Rocher · Internship (Paris Area)',
    expRocher:
      'Market Intelligence Intern in cosmetics. Analyzed cosmetic market data, structured KPIs, and produced competitive trend syntheses for local marketing teams.',
    dateBut: 'Sep 2023 to Jun 2026',
    titleBut: 'Université Paris Cité (IUT) · B.Sc. in Data Science',
    expBut:
      'Three year Bachelor of Science in Data Science (Statistical Exploration & Modeling track, IUT de Paris, Rives de Seine). Python, R, SQL, NoSQL, probability, data quality management, and BI dashboards.',
    stackLabel: 'STACK',
    elsewhereLabel: 'CONTACT',
    contactTitle: "Let's <em>talk.</em>",
    contactSub: 'Write a subject and message below to reach my inbox directly, without copying an email address.',
    fieldEmail: 'Your email',
    fieldEmailPlaceholder: 'you@domain.com',
    fieldSubject: 'Subject',
    fieldSubjectPlaceholder: 'Internship / Collaboration',
    fieldMessage: 'Message',
    fieldMessagePlaceholder: 'Hello Bilal...',
    sendBtn: 'Send message →',
    sendingBtn: 'Sending...',
    sentMsg: 'Message sent. I will reply shortly.',
    errValidation: 'Please fill in a valid email, subject, and message.',
    errSend: 'Unable to send directly right now.',
    localhostHint: 'Local preview mode: live delivery activates on GitHub Pages.',
    openMailFallback: 'Open mail draft ↗',
    resumeLink: 'Resume (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · Paris',
    footerRight: 'Open to 2028 internships in South Korea',
    dragHint: 'DRAG TO EXPLORE · CLICK ANY PIECE',
    openLink: 'Open project ↗',
    labNote: 'In preparation, building this myself soon.',
    projects: [
      { title: 'Pattern Recognition Engine', status: 'Shipped · 2026', blurb: 'Modular C++ engine for kNN, K-Means, and voting classifiers written from scratch for M1 VMI.', longDesc: 'Built for Master 1 Vision & Intelligent Machines at Université Paris Cité. Structured with clean object oriented C++ separating data pipelines, distance metrics, kNN / K-Means models, majority voting, and automated test suites.' },
      { title: 'Fashion MNIST CNN', status: 'Shipped · May 2026', blurb: 'Benchmark of Softmax, MLP, and CNN models on 70,000 apparel images with hyperparameter ablations.', longDesc: 'Trained and compared Softmax Regression (84.68%), 1 layer and 2 layer MLPs (87.84%), and a CNN reaching 89.20% test accuracy with fewer parameters than MLP B. Includes learning rate, batch size, dropout studies, and confusion matrices.' },
      { title: 'SkinTone Colorimetry Lab', status: 'In Lab · Planned', blurb: 'Upcoming vision pipeline for lighting invariant skin tone analysis (CIE Lab / ITA°) across diverse skin tones.', longDesc: 'Born from combining my cosmetics internships with M1 VMI image processing. The goal is to build an open, object oriented Python pipeline for white balance normalization, skin segmentation, and CIE Lab / ITA° colorimetry under real world lighting.' },
      { title: 'K-Beauty INCI Vision', status: 'Concept · Planned', blurb: 'Planned OCR & NLP skincare assistant decoding cosmetic INCI ingredient lists for personalized routines.', longDesc: 'Connecting computer vision (packaging OCR) with cosmetics formulation knowledge to parse INCI ingredient lists, surface key actives (centella, niacinamide, retinoids), and compare K-Beauty and French skincare products cleanly.' },
      { title: 'Auto Credit Risk Dashboard', status: 'Shipped · 2025', blurb: 'Interactive Streamlit dashboard analyzing 102,443 real automotive credit applications for risk & commercial steering.', longDesc: 'Built an interactive Python and Streamlit analytics tool on 102,443 banking credit dossiers. Rigorous data cleaning, dynamic filters (loan type, score class, geography), KPIs (89% approval rate, 30.9% debt ratio), and portfolio risk reporting.' },
      { title: 'SQLite → MongoDB Migration', status: 'Shipped · 2025', blurb: 'Automated migration of ClassicModels relational DB into MongoDB with 10 rewritten aggregation pipelines.', longDesc: 'Redesigned the relational ClassicModels SQLite database into 3 document oriented MongoDB collections (customers, orders, employees) using Python and pymongo, and translated 10 complex SQL queries into MongoDB aggregation pipelines.' },
      { title: 'German Credit EDA', status: 'Shipped · 2025', blurb: 'Exploratory statistical analysis & customer risk segmentation on the Statlog German Credit dataset.', longDesc: 'Comprehensive Python (Pandas, Matplotlib, Seaborn) exploratory study uncovering statistical drivers behind customer credit classification through distribution analysis, correlation matrices, and variable segmentation.' },
      { title: 'Pokémon 800+ Analytics', status: 'Shipped · 2025', blurb: 'Statistical exploration of 800+ Pokémon combat characteristics, types, and generations in R.', longDesc: 'Statistical study built with R, dplyr, and ggplot2 exploring combat metrics (HP, Attack, Defense), elemental type distributions, and legendary vs standard comparisons across generations.' },
    ],
  },
  fr: {
    navCanvas: 'Canvas',
    navWork: 'Projets',
    navLab: 'Labo',
    navAbout: 'Parcours',
    navContact: 'Contact',
    heroLeft: 'Vision & IA',
    heroRight: 'Cosmétique',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> Étudiant en Master Vision et Machine Intelligente à Paris. Orienté POO (C++, Python), IA et vision par ordinateur appliquées à la cosmétique. Objectif stage en Corée du Sud en 2028.',
    workLabel: 'PROJETS & ARCHIVES · 08',
    workHeading: 'Projets &amp; <em>Labo Cosmétique</em>',
    filterAll: 'Tous (8)',
    filterAi: 'IA & POO (2)',
    filterBeauty: 'Labo Beauté (2)',
    filterData: 'Data Science (4)',
    openCanvas: 'Ouvrir le Canvas 2D ↗',
    openNotes: 'Voir la fiche ↗',
    cvShort: 'CV',
    labKicker: 'SPÉCIMEN 3D INTERACTIF · STUDIO THREE.JS BLOOM',
    labHeading: 'Labo <em>Cosmétique &amp; Vision</em>',
    labPill0: '01 Camélia CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 OCR INCI',
    labSpecs: [
      { metric: 'CAM-01 · SEGMENTATION 98,4%', title: 'Segmentation Botanique Camélia', note: 'Suivi en temps réel des contours d’émulsions botaniques et de la diffusion lumineuse dans une chambre optique en verre.' },
      { metric: 'ITA-02 · ΔE2000 < 0,9 · D65', title: 'Colorimétrie Cutanée CIE Lab', note: 'Calibration colorimétrique invariante à l’éclairage mesurant les coordonnées L*a*b* et l’angle ITA° pour chaque carnation.' },
      { metric: 'INC-03 · CONF OCR 99,1%', title: 'Vision Moléculaire INCI K-Beauty', note: 'Extraction OCR sur packaging et décodage en direct des actifs niacinamide, centella et peptides.' },
    ],
    bgLabel: 'PARCOURS',
    aboutTitle: 'Code, vision &amp; <em>beauty tech.</em>',
    aboutIntro:
      'Après un BUT Sciences des Données et deux stages dans la cosmétique française, j’ai intégré le Master 1 Vision et Machine Intelligente (VMI) à l’Université Paris Cité. Je développe des architectures propres en C++ et Python, mes propres applications, et des outils de vision par ordinateur appliqués à la peau et aux cosmétiques.',
    dateSeon: '2026 · En cours',
    titleSeon: 'SEON (선) · Fondateur',
    seonLink: 'Voir le site SEON ↗',
    expSeon:
      'Fondateur et développeur de SEON, une application minimaliste de concentration inspirée de l’esthétique coréenne, codée en natif Swift et SwiftUI pour iPhone et Mac (chronographe 60 crans, habitudes sur 16 semaines, rappels, Live Activities et suivi 10 000 heures).',
    dateVmi: 'Sept. 2026 à Juin 2027',
    titleVmi: 'Université Paris Cité · M1 VMI',
    expVmi:
      'Master 1 Informatique, parcours Vision et Machine Intelligente. Vision par ordinateur, reconnaissance des formes, traitement du signal et des images, POO en C++ et Python. Préparation d’une mobilité M2 et d’un stage 2028 en Corée du Sud.',
    dateFleurance: 'Juin à Sept. 2026',
    titleFleurance: 'Fleurance Nature · Stage (Paris)',
    expFleurance:
      'Stage Consultant Data Power BI en cosmétiques bio. Migration du reporting commercial d’Excel vers Power BI (ERP Sage X3), audit et fiabilisation du modèle en étoile et création de KPIs DAX.',
    dateRocher: 'Avr. à Juil. 2025',
    titleRocher: 'Groupe Rocher · Stage (Issy les Moulineaux)',
    expRocher:
      'Stage Assistant Market Intelligence en cosmétique. Analyse des données du marché cosmétique, conception d’indicateurs de pilotage et veilles concurrentielles sur les tendances beauté.',
    dateBut: 'Sept. 2023 à Juin 2026',
    titleBut: 'IUT de Paris, Rives de Seine · BUT Sciences des Données',
    expBut:
      'Parcours Exploration et modélisation statistique (Université Paris Cité). Python, R, SQL, NoSQL, probabilités, gestion de la qualité des données (DQM), automatisation et tableaux de bord BI.',
    stackLabel: 'STACK',
    elsewhereLabel: 'CONTACT',
    contactTitle: 'Me <em>contacter.</em>',
    contactSub: 'Indiquez un objet et votre message plus bas pour m’écrire directement par mail, sans copier d’adresse.',
    fieldEmail: 'Votre email',
    fieldEmailPlaceholder: 'vous@exemple.com',
    fieldSubject: 'Objet',
    fieldSubjectPlaceholder: 'Stage / Collaboration',
    fieldMessage: 'Message',
    fieldMessagePlaceholder: 'Bonjour Bilal...',
    sendBtn: 'Envoyer le message →',
    sendingBtn: 'Envoi en cours...',
    sentMsg: 'Message envoyé. Je vous répondrai rapidement.',
    errValidation: 'Veuillez renseigner un email valide, un objet et un message.',
    errSend: 'Envoi direct indisponible pour le moment.',
    localhostHint: 'Aperçu local : l’envoi direct s’active sur GitHub Pages.',
    openMailFallback: 'Ouvrir dans Mail ↗',
    resumeLink: 'CV (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · Paris',
    footerRight: 'Recherche un stage 2028 en Corée du Sud',
    dragHint: 'GLISSER POUR EXPLORER · CLIQUER SUR UN PROJET',
    openLink: 'Ouvrir le projet ↗',
    labNote: 'En préparation, projet que je prévois de développer en autonomie.',
    projects: [
      { title: 'Pattern Recognition Engine', status: 'Publié · 2026', blurb: 'Moteur de reconnaissance des formes en C++ modulaire (kNN, K-Means, vote) codé de zéro en M1 VMI.', longDesc: 'Développé en Master 1 VMI à Université Paris Cité. Architecture C++ orientée objet séparant chargement des données, métriques de distance, classifieurs kNN / K-Means, vote majoritaire et tests.' },
      { title: 'Fashion MNIST CNN', status: 'Publié · Mai 2026', blurb: 'Benchmark de modèles Softmax, MLP et CNN sur 70 000 images avec étude d’hyperparamètres.', longDesc: 'Comparaison entre régression Softmax (84,68%), MLP (87,84%) et CNN (89,20% sur le jeu de test avec moins de paramètres que le MLP B). Matrices de confusion et ablations incluses.' },
      { title: 'SkinTone Colorimetry Lab', status: 'En Labo · Prévu', blurb: 'Futur pipeline de vision pour analyser les carnations (CIE Lab / ITA°) malgré les variations d’éclairage.', longDesc: 'Né de la rencontre entre mes stages cosmétiques et mes cours de traitement d’image en M1 VMI. Objectif : un pipeline Python orienté objet propre pour la balance des blancs, la segmentation de peau et la colorimétrie CIE Lab / ITA°.' },
      { title: 'K-Beauty INCI Vision', status: 'Concept · Prévu', blurb: 'Assistant skincare combinant OCR et NLP pour décoder les listes d’ingrédients INCI.', longDesc: 'Relier vision par ordinateur (OCR sur packaging) et connaissance cosmétique pour analyser les listes INCI, repérer les actifs clés (centella, niacinamide, rétinoïdes) et comparer des soins K-Beauty et français.' },
      { title: 'Risque Crédits Auto', status: 'Publié · 2025', blurb: 'Dashboard interactif Streamlit sur 102 443 demandes de crédit auto pour le pilotage commercial et risque.', longDesc: 'Application Python et Streamlit analysant 102 443 dossiers bancaires réels. Nettoyage de données, filtres dynamiques, KPIs (taux d’octroi 89%, endettement 30,9%) et visualisations géographiques et mensuelles.' },
      { title: 'Migration SQLite → MongoDB', status: 'Publié · 2025', blurb: 'Migration automatisée de ClassicModels vers MongoDB avec 10 pipelines d’agrégation réécrits.', longDesc: 'Refonte de la base relationnelle SQLite en 3 collections orientées documents (customers, orders, employees) avec Python et pymongo, et réécriture de 10 requêtes SQL complexes en aggregation pipelines.' },
      { title: 'German Credit Data EDA', status: 'Publié · 2025', blurb: 'Analyse exploratoire statistique et segmentation clients sur le dataset Statlog German Credit.', longDesc: 'Étude Python (Pandas, Matplotlib, Seaborn) identifiant les facteurs statistiques qui influencent la classification du risque client via distributions, corrélations et segmentations.' },
      { title: 'Analyse 800+ Pokémon', status: 'Publié · 2025', blurb: 'Exploration statistique complète de 800+ Pokémon (types, stats de combat, légendaires) sous R.', longDesc: 'Analyse réalisée avec R, dplyr et ggplot2 étudiant les relations entre caractéristiques de combat (HP, attaque, défense), les types et la comparaison légendaires vs standards.' },
    ],
  },
  ko: {
    navCanvas: '캔버스',
    navWork: '프로젝트',
    navLab: '랩',
    navAbout: '소개',
    navContact: '연락처',
    heroLeft: '비전 & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> 파리 시테 대학교 비전 및 지능형 머신(VMI) 석사 과정. 객체지향 프로그래밍(C++, Python), AI 및 컴퓨터 비전을 화장품·뷰티테크에 접목하고 있으며 2028년 한국 인턴십을 준비 중입니다.',
    workLabel: '프로젝트 & 아카이브 · 08',
    workHeading: '프로젝트 &amp; <em>뷰티테크 랩</em>',
    filterAll: '전체 (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: '뷰티 랩 (2)',
    filterData: '데이터 사이언스 (4)',
    openCanvas: '2D 캔버스 열기 ↗',
    openNotes: '자세히 보기 ↗',
    cvShort: '이력서',
    labKicker: '인터랙티브 3D 표본 · THREE.JS 블룸 스튜디오',
    labHeading: '코스메틱 &amp; <em>비전 랩</em>',
    labPill0: '01 동백 CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 INCI OCR',
    labSpecs: [
      { metric: 'CAM-01 · 세그멘테이션 98.4%', title: '동백 보태니컬 세그멘테이션', note: '광학 유리 챔버 내부에서 식물성 에멀전과 빛 산란 윤곽을 실시간 픽셀 비전으로 추적합니다.' },
      { metric: 'ITA-02 · ΔE2000 < 0.9 · D65', title: 'CIE Lab 피부 색채 측정', note: '조명 변화에 강인한 캘리브레이션으로 다양한 피부 톤의 L*a*b* 좌표와 ITA° 각도를 정밀 분석합니다.' },
      { metric: 'INC-03 · OCR 신뢰도 99.1%', title: 'K-뷰티 INCI 분자 비전', note: '패키지 OCR과 성분 파서로 나이아신아마이드, 센텔라, 펩타이드 복합체를 실시간 분석합니다.' },
    ],
    bgLabel: '경력 및 학력',
    aboutTitle: '소프트웨어와 <em>뷰티테크</em>의 만남.',
    aboutIntro:
      '데이터 사이언스 학사(B.Sc.)와 프랑스 화장품 기업(Groupe Rocher, Fleurance Nature)에서의 두 차례 인턴십을 거쳐 파리 시테 대학교 VMI 석사 과정에 진학했습니다. 깔끔한 객체지향 설계, 직접 만드는 앱, 그리고 피부와 화장품을 이해하는 컴퓨터 비전 기술을 탐구합니다.',
    dateSeon: '2026 · 진행 중',
    titleSeon: 'SEON (선) · 설립자',
    seonLink: 'SEON 사이트 보기 ↗',
    expSeon:
      '한국적 미학에서 영감을 받은 미니멀 집중 앱 SEON의 설립자이자 개발자입니다. iPhone과 Mac용 네이티브 Swift 및 SwiftUI로 개발했습니다 (60눈금 크로노그래프, 16주 습관, 리마인더, Live Activities, 10,000시간 페이스).',
    dateVmi: '2026.09 ~ 2027.06',
    titleVmi: '파리 시테 대학교 · VMI 석사 1년차 (M1)',
    expVmi: '컴퓨터 비전, 패턴 인식, 신호 및 영상 처리, C++ / Python 객체지향 프로그래밍. 2027/2028년 한국 교환 및 인턴십 준비 중.',
    dateFleurance: '2026.06 ~ 2026.09',
    titleFleurance: 'Fleurance Nature · 인턴십 (파리)',
    expFleurance: '유기농 화장품 기업 데이터 & Power BI 컨설턴트 인턴. Sage X3 ERP 기반 상업 리포팅을 Excel에서 Power BI로 전환하고 스타 스키마 검증 및 DAX KPI 구축.',
    dateRocher: '2025.04 ~ 2025.07',
    titleRocher: 'Groupe Rocher · 인턴십 (파리 근교)',
    expRocher: '글로벌 화장품 그룹 마켓 인텔리전스 인턴. 화장품 시장 데이터 분석 및 뷰티 트렌드 리포트 작성.',
    dateBut: '2023.09 ~ 2026.06',
    titleBut: '파리 시테 대학교 IUT · 데이터 사이언스 학사 (B.Sc.)',
    expBut: '통계 탐색 및 모델링 전공 (3년제 이학사). Python, R, SQL, NoSQL, 확률·통계, 데이터 품질 관리(DQM) 및 BI 대시보드 구축.',
    stackLabel: '기술 스택',
    elsewhereLabel: '연락처',
    contactTitle: '함께 <em>이야기해요.</em>',
    contactSub: '이메일 주소를 복사할 필요 없이 아래에 제목과 메시지를 남겨주시면 제 메일함으로 바로 전송됩니다.',
    fieldEmail: '이메일',
    fieldEmailPlaceholder: 'you@domain.com',
    fieldSubject: '제목',
    fieldSubjectPlaceholder: '인턴십 / 협업 문의',
    fieldMessage: '메시지',
    fieldMessagePlaceholder: '안녕하세요 Bilal님...',
    sendBtn: '메시지 보내기 →',
    sendingBtn: '전송 중...',
    sentMsg: '메시지가 전송되었습니다. 빠르게 답변드리겠습니다.',
    errValidation: '유효한 이메일, 제목, 메시지를 모두 입력해 주세요.',
    errSend: '현재 바로 전송할 수 없습니다.',
    localhostHint: '로컬 미리보기 모드: GitHub Pages에서 실시간 전송이 활성화됩니다.',
    openMailFallback: '메일 앱으로 열기 ↗',
    resumeLink: '이력서 (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · 파리',
    footerRight: '2028년 대한민국 인턴십 희망',
    dragHint: '드래그하여 탐색 · 클릭하여 상세 보기',
    openLink: '프로젝트 열기 ↗',
    labNote: '직접 구현을 준비 중인 로드맵 프로젝트입니다.',
    projects: [
      { title: 'Pattern Recognition Engine', status: '완료 · 2026', blurb: 'M1 VMI 과정에서 C++로 직접 구현한 모듈형 kNN, K-Means, 투표 분류기 엔진.', longDesc: '파리 시테 대학교 M1 VMI 프로젝트. 데이터 로더, 거리 지표, kNN / K-Means 분류기 및 자동 테스트를 깔끔한 C++ 객체지향 구조로 설계했습니다.' },
      { title: 'Fashion MNIST CNN', status: '완료 · 2026.05', blurb: '70,000장 의류 이미지 대상 Softmax, MLP, CNN 성능 비교 및 하이퍼파라미터 실험.', longDesc: 'Softmax(84.68%), MLP(87.84%), CNN(89.20%) 모델을 TensorFlow/Keras로 비교 분석했습니다.' },
      { title: 'SkinTone Colorimetry Lab', status: '연구 중 · 예정', blurb: '조명 변화에 강인한 피부 톤 분석(CIE Lab / ITA°) 컴퓨터 비전 파이프라인 구상.', longDesc: '화장품 업계 경험과 영상 처리 전공을 결합해 다양한 피부 톤과 조명 환경에서도 일관된 색채 분석을 수행하는 객체지향 Python 파이프라인을 설계 중입니다.' },
      { title: 'K-Beauty INCI Vision', status: '콘셉트 · 예정', blurb: '화장품 전성분(INCI)을 OCR·NLP로 분석해 개인 맞춤 스킨케어를 제안하는 프로젝트.', longDesc: '패키지 OCR과 화장품 성분 데이터를 결합해 핵심 효능 성분을 해석하고 K-뷰티와 프랑스 스킨케어를 비교하는 도구입니다.' },
      { title: '자동차 대출 리스크 대시보드', status: '완료 · 2025', blurb: '102,443건의 자동차 대출 데이터를 분석하는 인터랙티브 Streamlit 대시보드.', longDesc: '실제 은행 포트폴리오 데이터를 정제하고 승인율(89%), 부채비율(30.9%) 등 핵심 KPI와 지역·월별 추이를 시각화했습니다.' },
      { title: 'SQLite → MongoDB 마이그레이션', status: '완료 · 2025', blurb: 'ClassicModels 관계형 DB를 MongoDB로 자동 이관하고 10개 집계 파이프라인 재작성.', longDesc: 'SQLite 스키마를 3개의 문서 컬렉션으로 재설계하고 복잡한 SQL 쿼리를 MongoDB Aggregation Pipeline으로 변환했습니다.' },
      { title: 'German Credit 탐색 분석', status: '완료 · 2025', blurb: 'Statlog German Credit 데이터셋 기반 고객 신용 분류 요인 통계 분석.', longDesc: 'Python(Pandas, Matplotlib, Seaborn)으로 변수 분포, 상관관계, 고객 세그먼트를 심층 분석했습니다.' },
      { title: '포켓몬 800+ 통계 분석', status: '완료 · 2025', blurb: 'R과 ggplot2로 800마리 이상 포켓몬의 전투 능력치와 타입 분포를 탐색.', longDesc: 'R, dplyr, ggplot2를 활용해 세대별·타입별 능력치와 전설 포켓몬 특성을 비교 시각화했습니다.' },
    ],
  },
  ja: {
    navCanvas: 'キャンバス',
    navWork: '制作物',
    navLab: 'ラボ',
    navAbout: '経歴',
    navContact: '連絡先',
    heroLeft: 'Vision & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> パリ・シテ大学にてビジョン＆知能機械（VMI）修士課程に在籍。C++・Pythonによるオブジェクト指向開発、AI・コンピュータビジョンと化粧品・ビューティーテックの融合を探求しています。2028年韓国インターン志望。',
    workLabel: '制作物 & アーカイブ · 08',
    workHeading: 'プロジェクト &amp; <em>ビューティーラボ</em>',
    filterAll: 'すべて (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: 'ビューティーラボ (2)',
    filterData: 'データサイエンス (4)',
    openCanvas: '2Dキャンバスを開く ↗',
    openNotes: '詳細を見る ↗',
    cvShort: '履歴書',
    labKicker: 'インタラクティブ 3D 標本 · THREE.JS ブルームスタジオ',
    labHeading: 'コスメ &amp; <em>ビジョンラボ</em>',
    labPill0: '01 椿 CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 INCI OCR',
    labSpecs: [
      { metric: 'CAM-01 · 分割精度 98.4%', title: 'ボタニカル椿セグメンテーション', note: '光学ガラスチャンバー内で植物性エマルジョンと光散乱の輪郭をリアルタイムに追跡します。' },
      { metric: 'ITA-02 · ΔE2000 < 0.9 · D65', title: 'CIE Lab 肌色彩計測', note: '照明変動に強いキャリブレーションで多様な肌トーンのL*a*b*値とITA°角度を解析します。' },
      { metric: 'INC-03 · OCR 精度 99.1%', title: 'K-Beauty INCI 分子ビジョン', note: 'パッケージOCRと成分解析によりナイアシンアミドやツボクサ、ペプチド複合体を即座に識別します。' },
    ],
    bgLabel: '経歴',
    aboutTitle: 'ソフトウェアと<em>ビューティーテック</em>の融合。',
    aboutIntro:
      'データサイエンス学士（B.Sc.）およびフランスの化粧品企業2社（Groupe Rocher、Fleurance Nature）でのインターンを経て、パリ・シテ大学M1 VMI課程へ進学。オブジェクト指向設計、自社アプリ開発、そして肌と化粧品に寄り添う画像認識技術に取り組んでいます。',
    dateSeon: '2026年 · 現在',
    titleSeon: 'SEON (선) · 創設者',
    seonLink: 'SEON 公式サイト ↗',
    expSeon:
      '静かな韓国的美学に着想を得た集中アプリ「SEON」の創設者・開発者。iPhone・Mac向けにSwiftとSwiftUIでネイティブ開発（60目盛りクロノグラフ、16週間習慣トラッカー、リマインダー、Live Activities、10,000時間ペース管理）。',
    dateVmi: '2026年9月 〜 2027年6月',
    titleVmi: 'パリ・シテ大学 · VMI 修士1年 (M1)',
    expVmi: 'コンピュータビジョン、パターン認識、画像処理、C++ / PythonによるOOP設計。2027/2028年の韓国留学・インターンシップに向けて準備中。',
    dateFleurance: '2026年6月 〜 9月',
    titleFleurance: 'Fleurance Nature · インターンシップ (パリ)',
    expFleurance: 'オーガニック化粧品企業データ & Power BI コンサルタントインターン。Sage X3 ERP連携の営業レポートをExcelからPower BIへ移行、データ検証およびDAX KPIを構築。',
    dateRocher: '2025年4月 〜 7月',
    titleRocher: 'Groupe Rocher · インターンシップ (パリ近郊)',
    expRocher: '化粧品グループ マーケット・インテリジェンス インターン。化粧品市場データ分析およびビューティートレンド調査を担当。',
    dateBut: '2023年9月 〜 2026年6月',
    titleBut: 'パリ・シテ大学 IUT · データサイエンス学士 (B.Sc.)',
    expBut: '統計探索・モデリング専攻（3年制理学士）。Python、R、SQL、NoSQL、確率統計、データ品質管理およびBIダッシュボード制作。',
    stackLabel: '技術スタック',
    elsewhereLabel: '連絡先',
    contactTitle: 'お気軽に<em>ご連絡ください。</em>',
    contactSub: 'メールアドレスをコピーせず、下のフォームから件名と本文を直接お送りいただけます。',
    fieldEmail: 'メールアドレス',
    fieldEmailPlaceholder: 'you@domain.com',
    fieldSubject: '件名',
    fieldSubjectPlaceholder: 'インターンシップ / ご相談',
    fieldMessage: 'メッセージ',
    fieldMessagePlaceholder: 'こんにちは、Bilalさん...',
    sendBtn: '送信する →',
    sendingBtn: '送信中...',
    sentMsg: '送信されました。折り返しご連絡いたします。',
    errValidation: '有効なメールアドレス・件名・本文を入力してください。',
    errSend: '現在直接送信できません。',
    localhostHint: 'ローカルプレビュー中：GitHub Pages上で直接送信が有効になります。',
    openMailFallback: 'メールアプリで開く ↗',
    resumeLink: '履歴書 (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · パリ',
    footerRight: '2028年 韓国インターンシップ志望',
    dragHint: 'ドラッグで探索 · クリックで詳細',
    openLink: 'プロジェクトを開く ↗',
    labNote: '現在設計中で、これから実装予定のプロジェクトです。',
    projects: [
      { title: 'Pattern Recognition Engine', status: '公開済 · 2026', blurb: 'M1 VMI課題としてC++でスクラッチ実装したモジュール型kNN / K-Meansパターン認識エンジン。', longDesc: 'データ読込、距離計算、kNN・K-Means・多数決分類器、テスト群をクリーンなC++オブジェクト指向設計で実装。' },
      { title: 'Fashion MNIST CNN', status: '公開済 · 2026年5月', blurb: '7万枚の画像を用いたSoftmax・MLP・CNNモデルの比較およびハイパーパラメータ検証。', longDesc: 'TensorFlow/KerasでSoftmax(84.68%)、MLP(87.84%)、CNN(89.20%)を比較検証しました。' },
      { title: 'SkinTone Colorimetry Lab', status: '構想中 · 予定', blurb: '照明変化に強い肌色・色彩分析（CIE Lab / ITA°）コンピュータビジョン実験。', longDesc: '化粧品業界の経験と画像処理を掛け合わせ、多様な肌トーンに対応するPythonパイプラインを設計中。' },
      { title: 'K-Beauty INCI Vision', status: 'コンセプト · 予定', blurb: '化粧品成分表示（INCI）をOCRとNLPで解析し、パーソナライズ提案を行う構想。', longDesc: 'パッケージOCRと成分知識を組み合わせ、主要美容成分を抽出してK-Beautyとフランス化粧品を比較する構想。' },
      { title: '自動車ローンリスク分析', status: '公開済 · 2025', blurb: '102,443件の自動車ローン審査データを分析するStreamlitダッシュボード。', longDesc: '実銀行データを用いてデータクレンジング、承認率(89%)・負債比率(30.9%)のKPI可視化を実装。' },
      { title: 'SQLite → MongoDB 移行', status: '公開済 · 2025', blurb: 'ClassicModels DBをMongoDBへ自動移行し、10個の集計パイプラインを再設計。', longDesc: 'リレーショナルDBを3つのドキュメントコレクションへ再構築し、複雑なSQLを集計パイプラインへ変換。' },
      { title: 'German Credit データ分析', status: '公開済 · 2025', blurb: 'Statlog German Creditデータセットの探索的データ分析と顧客セグメンテーション。', longDesc: 'Python (Pandas, Matplotlib, Seaborn) による分布・相関・リスク要因分析。' },
      { title: 'ポケモン800+統計分析', status: '公開済 · 2025', blurb: 'Rとggplot2による800種以上のポケモン能力値・タイプ分布の統計探索。', longDesc: 'R、dplyr、ggplot2を用いて戦闘ステータスや伝説ポケモンの特徴を可視化。' },
    ],
  },
  'zh-Hans': {
    navCanvas: '画布',
    navWork: '项目',
    navLab: '实验室',
    navAbout: '背景',
    navContact: '联系',
    heroLeft: '视觉与 AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> 巴黎西岱大学视觉与智能机器（VMI）硕士在读。专注于面向对象编程（C++、Python）、人工智能与计算机视觉在美妆科技中的应用，计划 2028 年赴韩国实习。',
    workLabel: '精选项目与归档 · 08',
    workHeading: '项目与<em>美妆实验室</em>',
    filterAll: '全部 (8)',
    filterAi: 'AI 与 OOP (2)',
    filterBeauty: '美妆实验室 (2)',
    filterData: '数据科学 (4)',
    openCanvas: '打开 2D 画布 ↗',
    openNotes: '查看详情 ↗',
    cvShort: '简历',
    labKicker: '交互式 3D 样本 · THREE.JS 光学实验室',
    labHeading: '美妆与<em>计算机视觉实验室</em>',
    labPill0: '01 山茶 CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 INCI OCR',
    labSpecs: [
      { metric: 'CAM-01 · 分割精度 98.4%', title: '山茶植萃视觉分割', note: '在光学玻璃培养舱内实时追踪植萃精华乳液轮廓与微粒光散射特征。' },
      { metric: 'ITA-02 · ΔE2000 < 0.9 · D65', title: 'CIE Lab 肤色色度分析', note: '抗光照干扰的肤色校准球体，精准测量多元肤色的 L*a*b* 坐标与 ITA° 角度。' },
      { metric: 'INC-03 · OCR 置信度 99.1%', title: 'K-Beauty INCI 成分分子视觉', note: '结合包装 OCR 与配方解析，实时识别烟酰胺、积雪草与胜肽活性成分。' },
    ],
    bgLabel: '经历背景',
    aboutTitle: '软件工程与<em>美妆科技</em>的交汇。',
    aboutIntro:
      '在获得数据科学理学学士学位并在法国美妆企业（Groupe Rocher、Fleurance Nature）完成两段实习后，我进入巴黎西岱大学攻读视觉与智能机器（VMI）硕士。我注重清晰的面向对象架构，独立打造应用产品，并探索面向肤质与配方的计算机视觉工具。',
    dateSeon: '2026年 · 至今',
    titleSeon: 'SEON (선) · 创始人',
    seonLink: '访问 SEON 官网 ↗',
    expSeon:
      'SEON 创始人及开发者。这是一款受韩式极简美学启发的专注效率应用，采用 Swift 与 SwiftUI 原生开发，支持 iPhone 与 Mac（60刻度计时器、16周习惯追踪、提醒事项、灵动岛与 10,000 小时进度管理）。',
    dateVmi: '2026年9月 至 2027年6月',
    titleVmi: '巴黎西岱大学 · VMI 硕士一年级 (M1)',
    expVmi: '计算机视觉、模式识别、信号与图像处理、C++ / Python 面向对象开发。正在筹备硕士交流与 2028 年韩国实习。',
    dateFleurance: '2026年6月 至 9月',
    titleFleurance: 'Fleurance Nature · 实习 (巴黎)',
    expFleurance: '有机美妆企业数据与 Power BI 顾问实习生。基于 Sage X3 ERP 将商业报表从 Excel 迁移至 Power BI，校验星型模型并构建 DAX 指标。',
    dateRocher: '2025年4月 至 7月',
    titleRocher: 'Groupe Rocher · 实习 (巴黎近郊)',
    expRocher: '全球美妆集团市场情报实习生。分析美妆市场数据，为营销团队撰写竞争情报与趋势洞察。',
    dateBut: '2023年9月 至 2026年6月',
    titleBut: '巴黎西岱大学 IUT · 数据科学理学学士 (B.Sc.)',
    expBut: '统计探索与建模方向（三年制理学学士）。涵盖 Python、R、SQL、NoSQL、概率统计、数据质量管理（DQM）与商业智能看板。',
    stackLabel: '技术栈',
    elsewhereLabel: '联系我',
    contactTitle: '直接<em>联系我。</em>',
    contactSub: '无需复制邮箱，填写主题与内容即可直接发送至我的收件箱。',
    fieldEmail: '您的邮箱',
    fieldEmailPlaceholder: 'you@domain.com',
    fieldSubject: '主题',
    fieldSubjectPlaceholder: '实习 / 合作交流',
    fieldMessage: '留言内容',
    fieldMessagePlaceholder: '你好 Bilal...',
    sendBtn: '发送邮件 →',
    sendingBtn: '发送中...',
    sentMsg: '邮件已发送，我会尽快回复您。',
    errValidation: '请填写有效的邮箱、主题和留言内容。',
    errSend: '暂时无法直接发送。',
    localhostHint: '本地预览模式：上线至 GitHub Pages 后将自动启用直接发送。',
    openMailFallback: '通过邮件客户端打开 ↗',
    resumeLink: '简历 (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · 巴黎',
    footerRight: '寻找 2028 年韩国实习机会',
    dragHint: '拖拽探索 · 点击查看项目',
    openLink: '打开项目 ↗',
    labNote: '规划中，即将亲自开发实现的路线图项目。',
    projects: [
      { title: 'Pattern Recognition Engine', status: '已完成 · 2026', blurb: '硕士课程中从零构建的模块化 C++ 模式识别引擎（kNN、K-Means、投票分类器）。', longDesc: '采用清晰的 C++ 面向对象架构，分离数据加载、距离度量、kNN / K-Means 分类模型、多数投票及自动化测试。' },
      { title: 'Fashion MNIST CNN', status: '已完成 · 2026年5月', blurb: '基于 70,000 张服装图像的 Softmax、MLP 与 CNN 深度学习对比及超参数实验。', longDesc: '使用 TensorFlow/Keras 对比 Softmax (84.68%)、MLP (87.84%) 与 CNN (89.20% 准确率且参数更少)。' },
      { title: 'SkinTone Colorimetry Lab', status: '实验室 · 规划中', blurb: '面向多元肤色与复杂光照的 CIE Lab / ITA° 肤色色彩分析视觉管线。', longDesc: '结合美妆实习经验与图像处理课程，打造面向对象 Python 管线，实现白平衡校正与客观色度分析。' },
      { title: 'K-Beauty INCI Vision', status: '概念 · 规划中', blurb: '结合 OCR 与 NLP 解析化妆品 INCI 成分表并匹配护肤方案的智能助手。', longDesc: '通过包装 OCR 识别成分表，提取核心活性成分并对比韩妆与法系护肤配方。' },
      { title: '汽车信贷风险仪表盘', status: '已完成 · 2025', blurb: '分析 102,443 条真实汽车贷款申请的交互式 Streamlit 风险看板。', longDesc: '使用 Python/Streamlit 实现数据清洗、动态筛选与核心指标（89% 审批率、30.9% 负债率）可视化。' },
      { title: 'SQLite → MongoDB 迁移', status: '已完成 · 2025', blurb: '将 ClassicModels 关系型数据库自动迁移至 MongoDB 并重写 10 条聚合管道。', longDesc: '重构为 3 个文档集合（customers、orders、employees），使用 pymongo 重写复杂 SQL 查询。' },
      { title: 'German Credit 探索分析', status: '已完成 · 2025', blurb: '基于 Statlog 德国信贷数据集的统计探索与客户风险分群。', longDesc: '使用 Python (Pandas、Matplotlib、Seaborn) 分析影响信用分类的统计特征与相关性矩阵。' },
      { title: '800+ 宝可梦统计研究', status: '已完成 · 2025', blurb: '使用 R 与 ggplot2 深入探索 800+ 宝可梦属性、战力分布与世代趋势。', longDesc: '基于 R、dplyr、ggplot2 对比不同属性与传说宝可梦的统计特征分布。' },
    ],
  },
  yue: {
    navCanvas: '畫布',
    navWork: '項目',
    navLab: '實驗室',
    navAbout: '背景',
    navContact: '聯絡',
    heroLeft: '視覺與 AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> 喺巴黎西岱大學讀緊視覺同智能機器（VMI）碩士。專注物件導向編程（C++、Python）、人工智能同電腦視覺應用喺美妝科技，準備 2028 年去韓國實習。',
    workLabel: '精選項目與存檔 · 08',
    workHeading: '項目與<em>美妝實驗室</em>',
    filterAll: '全部 (8)',
    filterAi: 'AI 與 OOP (2)',
    filterBeauty: '美妝實驗室 (2)',
    filterData: '數據科學 (4)',
    openCanvas: '打開 2D 畫布 ↗',
    openNotes: '睇詳情 ↗',
    cvShort: '履歷',
    labKicker: '互動 3D 樣本 · THREE.JS 光學實驗室',
    labHeading: '美妝同<em>電腦視覺實驗室</em>',
    labPill0: '01 山茶 CV',
    labPill1: '02 CIE Lab ITA°',
    labPill2: '03 INCI OCR',
    labSpecs: [
      { metric: 'CAM-01 · 分割精度 98.4%', title: '山茶植萃視覺分割', note: '喺光學玻璃艙入面即時追蹤植萃精華乳液輪廓同微粒光散射特徵。' },
      { metric: 'ITA-02 · ΔE2000 < 0.9 · D65', title: 'CIE Lab 膚色色度分析', note: '抗光線變化嘅膚色校準球體，準確量度唔同膚色嘅 L*a*b* 座標同 ITA° 角度。' },
      { metric: 'INC-03 · OCR 準確度 99.1%', title: 'K-Beauty INCI 成分視覺', note: '配合包裝 OCR 同配方解析，即時識別煙酰胺、積雪草同胜肽活性成分。' },
    ],
    bgLabel: '經歷背景',
    aboutTitle: '軟件工程同<em>美妝科技</em>嘅結合。',
    aboutIntro:
      '讀完數據科學理學士學位同喺兩間法國美妝公司（Groupe Rocher、Fleurance Nature）做過實習之後，我入咗巴黎西岱大學讀視覺同智能機器（VMI）碩士。我鍾意寫乾淨嘅物件導向程式、自己開發應用程式，亦研究用電腦視覺分析膚質同美妝配方。',
    dateSeon: '2026年 · 至今',
    titleSeon: 'SEON (선) · 創辦人',
    seonLink: '去 SEON 官網 ↗',
    expSeon:
      'SEON 創辦人同開發者。呢款極簡專注 App 以韓式美學為靈感，用原生 Swift 同 SwiftUI 寫俾 iPhone 同 Mac（60格計時器、16星期習慣追蹤、提醒事項、即時動態同 10,000 小時進度追蹤）。',
    dateVmi: '2026年9月 至 2027年6月',
    titleVmi: '巴黎西岱大學 · VMI 碩士一年級 (M1)',
    expVmi: '電腦視覺、模式識別、訊號同圖像處理、C++ 同 Python 物件導向開發。準備緊碩士交換同 2028 年韓國實習。',
    dateFleurance: '2026年6月 至 9月',
    titleFleurance: 'Fleurance Nature · 實習 (巴黎)',
    expFleurance: '有機美妝公司數據同 Power BI 顧問實習生。將基於 Sage X3 ERP 嘅商業報表由 Excel 遷移去 Power BI，核對星型模型同設計 DAX 指標。',
    dateRocher: '2025年4月 至 7月',
    titleRocher: 'Groupe Rocher · 實習 (巴黎近郊)',
    expRocher: '國際美妝集團市場情報實習生。分析美妝市場數據，為市場部整理競爭分析同美容趨勢報告。',
    dateBut: '2023年9月 至 2026年6月',
    titleBut: '巴黎西岱大學 IUT · 數據科學理學士 (B.Sc.)',
    expBut: '統計探索同建模方向（三年制理學士）。涵蓋 Python、R、SQL、NoSQL、概率統計、數據質素管理（DQM）同 BI 儀表板。',
    stackLabel: '技術棧',
    elsewhereLabel: '聯絡我',
    contactTitle: '直接<em>聯絡我。</em>',
    contactSub: '唔使複製電郵，直接喺下面寫低主題同訊息，就會直接寄去我信箱。',
    fieldEmail: '你嘅電郵',
    fieldEmailPlaceholder: 'you@domain.com',
    fieldSubject: '主題',
    fieldSubjectPlaceholder: '實習 / 合作傾偈',
    fieldMessage: '訊息內容',
    fieldMessagePlaceholder: 'Hello Bilal...',
    sendBtn: '發送訊息 →',
    sendingBtn: '發送緊...',
    sentMsg: '訊息已經寄出，我會盡快覆你。',
    errValidation: '請填寫有效嘅電郵、主題同訊息內容。',
    errSend: '暫時未能直接發送。',
    localhostHint: '本地預覽模式：上載去 GitHub Pages 後就會啟用直接發送。',
    openMailFallback: '用電郵程式打開 ↗',
    resumeLink: '履歷 (PDF)',
    footerLeft: 'Bilal Khafifi Azzaoui · 巴黎',
    footerRight: '搵緊 2028 年韓國實習機會',
    dragHint: '拖曳探索 · 點擊睇詳情',
    openLink: '打開項目 ↗',
    labNote: '規劃緊，準備自己親手開發嘅項目。',
    projects: [
      { title: 'Pattern Recognition Engine', status: '已完成 · 2026', blurb: '碩士課程由零寫起嘅模組化 C++ 模式識別引擎（kNN、K-Means、投票分類器）。', longDesc: '採用清晰嘅 C++ 物件導向架構，分開數據載入、距離計算、kNN / K-Means 模型、多數投票同自動測試。' },
      { title: 'Fashion MNIST CNN', status: '已完成 · 2026年5月', blurb: '用 70,000 張服裝圖片比較 Softmax、MLP 同 CNN 表現，再做超參數實驗。', longDesc: '用 TensorFlow/Keras 比較 Softmax (84.68%)、MLP (87.84%) 同 CNN (89.20% 準確率而且參數更少)。' },
      { title: 'SkinTone Colorimetry Lab', status: '實驗室 · 規劃中', blurb: '針對唔同膚色同複雜光線嘅 CIE Lab / ITA° 膚色色彩分析電腦視覺流程。', longDesc: '結合美妝實習經驗同圖像處理課程，建立物件導向 Python 流程，做白平衡校正同客觀色度分析。' },
      { title: 'K-Beauty INCI Vision', status: '概念 · 規劃中', blurb: '結合 OCR 同 NLP 解讀護膚品 INCI 成分表，配對個人化護膚方案。', longDesc: '透過包裝 OCR 識別成分表，抽出核心活性成分，再比較韓系同法系護膚配方。' },
      { title: '汽車信貸風險儀表板', status: '已完成 · 2025', blurb: '分析 102,443 宗真實汽車貸款申請嘅互動式 Streamlit 風險看板。', longDesc: '用 Python 同 Streamlit 做數據清洗、動態篩選同核心指標（89% 批核率、30.9% 負債比率）視覺化。' },
      { title: 'SQLite → MongoDB 遷移', status: '已完成 · 2025', blurb: '將 ClassicModels 關聯式資料庫自動遷移去 MongoDB，再重寫 10 條聚合管道。', longDesc: '重構成 3 個文件集合（customers、orders、employees），用 pymongo 重寫複雜 SQL 查詢。' },
      { title: 'German Credit 探索分析', status: '已完成 · 2025', blurb: '基於 Statlog 德國信貸數據集嘅統計探索同客戶風險分群。', longDesc: '用 Python (Pandas、Matplotlib、Seaborn) 分析影響信貸分類嘅統計特徵同相關矩陣。' },
      { title: '800+ 寶可夢統計研究', status: '已完成 · 2025', blurb: '用 R 同 ggplot2 深入探索 800+ 寶可夢屬性、戰力分佈同世代趨勢。', longDesc: '基於 R、dplyr、ggplot2 比較唔同屬性同傳說級寶可夢嘅統計特徵分佈。' },
    ],
  },
};

let currentLang = 'en';

/* =========================================================
   2. Live Dual Clock
   ========================================================= */
const clockEl = document.getElementById('dual-clock');
function updateClock() {
  const now = new Date();
  const fmt = (tz) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: tz,
    }).format(now);
  if (clockEl) {
    clockEl.innerHTML = `Paris ${fmt('Europe/Paris')} &nbsp;/&nbsp; Seoul ${fmt('Asia/Seoul')}`;
  }
}
updateClock();
setInterval(updateClock, 15000);

/* =========================================================
   3. All 8 Projects (AI/OOP + Cosmetics Lab + Data Archive)
   ========================================================= */
const PROJECT_BASE = [
  {
    id: 0,
    num: '01',
    group: 'ai',
    category: 'OOP · C++',
    isLab: false,
    shortTag: 'C++',
    details: ['STACK: C++, Make, Pattern Recognition', 'REPO: github.com/bilalkhajob-ai/projet-rf-sharvit'],
    url: 'https://github.com/bilalkhajob-ai/projet-rf-sharvit',
    swatches: ['#18181B', '#71717A', '#B82924'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#131316"/><g stroke="#F2F2F4" stroke-opacity="0.07" stroke-width="1"><line x1="0" y1="110" x2="420" y2="110"/><line x1="0" y1="220" x2="420" y2="220"/><line x1="0" y1="330" x2="420" y2="330"/><line x1="105" y1="0" x2="105" y2="440"/><line x1="210" y1="0" x2="210" y2="440"/><line x1="315" y1="0" x2="315" y2="440"/></g><path d="M0 245 L188 212 L252 0" fill="none" stroke="#E0473E" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 4"/><path d="M188 212 L340 440" fill="none" stroke="#E0473E" stroke-opacity="0.55" stroke-width="1.3" stroke-dasharray="4 4"/><circle cx="196" cy="202" r="76" fill="#B82924" fill-opacity="0.11" stroke="#E0473E" stroke-width="1.2" stroke-dasharray="3 4"/><g fill="#A1A1AA"><circle cx="90" cy="128" r="4.5"/><circle cx="132" cy="148" r="4.5"/><circle cx="115" cy="182" r="4.5"/><circle cx="152" cy="166" r="4.5"/><circle cx="72" cy="168" r="4.5"/></g><g fill="#F4F4F5"><circle cx="288" cy="118" r="4.5"/><circle cx="322" cy="154" r="4.5"/><circle cx="268" cy="162" r="4.5"/><circle cx="305" cy="196" r="4.5"/></g><g fill="#E0473E"><circle cx="144" cy="286" r="4.5"/><circle cx="192" cy="312" r="4.5"/><circle cx="118" cy="322" r="4.5"/><circle cx="222" cy="272" r="4.5"/></g><rect x="190" y="196" width="12" height="12" fill="#E0473E" stroke="#F4F4F5" stroke-width="1.2"/><text x="64" y="102" fill="#A1A1AA" font-family="IBM Plex Mono, monospace" font-size="10">ω1 · cluster A</text><text x="274" y="96" fill="#F4F4F5" fill-opacity="0.78" font-family="IBM Plex Mono, monospace" font-size="10">ω2 · cluster B</text><text x="108" y="354" fill="#E0473E" font-family="IBM Plex Mono, monospace" font-size="10">ω3 · k=5 vote</text><text x="28" y="408" fill="#F4F4F5" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">k-NN / K-MEANS · C++ OOP</text></svg>`,
  },
  {
    id: 1,
    num: '02',
    group: 'ai',
    category: 'Deep Learning',
    isLab: false,
    shortTag: '89.2%',
    details: ['RESULT: 89.20% Test Accuracy (CNN, 225,034 params)', 'STACK: Python, TensorFlow / Keras, Matplotlib, Seaborn'],
    url: 'https://github.com/bilalkhajob-ai/fashion-mnist-cnn-benchmark',
    swatches: ['#B82924', '#52525B', '#D4D4D8'],
    art: `<div class="cf-real-plate"><img src="assets/fashion-mnist-cnn.png" alt="Real Fashion-MNIST CNN training and validation learning curves" loading="lazy" /><div class="cf-real-plate__cap">REAL CURVES · CNN 89.20% · 225,034 PARAMS</div></div>`,
  },
  {
    id: 2,
    num: '03',
    group: 'beauty',
    category: 'CV × Cosmetics',
    isLab: true,
    shortTag: 'IN LAB',
    details: ['STATUS: In design (2026 / 2027)', 'FOCUS: CIE Lab color space, ITA° angle, OpenCV, OOP Python'],
    url: null,
    swatches: ['#EBD5C1', '#C89878', '#7D513C'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F6F6F5"/><text x="28" y="72" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="10.5">CIE L*a*b* · ITA° CALIBRATION</text><g transform="translate(28, 92)"><rect x="0" y="0" width="66" height="176" rx="10" fill="#F2DFCF"/><rect x="74" y="0" width="66" height="176" rx="10" fill="#DFC0A5"/><rect x="148" y="0" width="66" height="176" rx="10" fill="#C69473"/><rect x="222" y="0" width="66" height="176" rx="10" fill="#9E6A4E"/><rect x="296" y="0" width="66" height="176" rx="10" fill="#6E4432"/><text x="10" y="196" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">+58°</text><text x="84" y="196" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">+42°</text><text x="158" y="196" fill="#B82924" font-family="IBM Plex Mono, monospace" font-size="9.5">+26°</text><text x="234" y="196" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">+8°</text><text x="306" y="196" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">-24°</text></g><rect x="28" y="316" width="364" height="54" rx="10" fill="#FFFFFF" stroke="#18181B" stroke-opacity="0.10"/><text x="44" y="340" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="11">WB: D65  ·  L* 64.2  ·  b* 18.7</text><text x="44" y="358" fill="#B82924" font-family="IBM Plex Mono, monospace" font-size="10.5">ΔE2000 &lt; 1.2 · LIGHTING INVARIANT</text><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">SKINTONE COLORIMETRY · CV</text></svg>`,
  },
  {
    id: 3,
    num: '04',
    group: 'beauty',
    category: 'AI × Skincare',
    isLab: true,
    shortTag: 'CONCEPT',
    details: ['STATUS: Planned roadmap concept', 'FOCUS: OCR, NLP, K-Beauty ingredient intelligence'],
    url: null,
    swatches: ['#18181B', '#71717A', '#B82924'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F2F2F3"/><rect x="34" y="66" width="352" height="304" rx="16" fill="#FFFFFF" stroke="#18181B" stroke-opacity="0.10"/><text x="54" y="98" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">INCI PACKAGING OCR · DETECTION</text><rect x="52" y="118" width="246" height="34" rx="5" fill="#B82924" fill-opacity="0.09" stroke="#B82924" stroke-width="1.2"/><text x="64" y="139" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="11.5">Niacinamide (5%)</text><text x="308" y="139" fill="#B82924" font-family="IBM Plex Mono, monospace" font-size="10">0.98</text><rect x="52" y="168" width="246" height="34" rx="5" fill="#18181B" fill-opacity="0.06" stroke="#18181B" stroke-width="1.1"/><text x="64" y="189" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="11.5">Centella Asiatica</text><text x="308" y="189" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="10">0.96</text><rect x="52" y="218" width="246" height="34" rx="5" fill="#71717A" fill-opacity="0.09" stroke="#71717A" stroke-width="1.1"/><text x="64" y="239" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="11.5">Panthenol · Ceramide</text><text x="308" y="239" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">0.94</text><line x1="52" y1="278" x2="368" y2="278" stroke="#18181B" stroke-opacity="0.10"/><text x="54" y="308" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="10.5">MATCH: Barrier repair · Sensitive skin</text><text x="54" y="330" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">FR × KR formulation comparison</text><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">INCI · OCR · K-BEAUTY</text></svg>`,
  },
  {
    id: 4,
    num: '05',
    group: 'data',
    category: 'Python · Streamlit',
    isLab: false,
    shortTag: '102K ROWS',
    details: ['SCALE: 102,443 real banking credit applications', 'KPI: 89% approval rate · 30.9% avg debt ratio'],
    url: 'https://bilalkhajob-ai.github.io/Website-Resume/RapportRisqueBancaire_KHAFIFIAZZAOUI_SUBRAMANIAM_UZAN.pdf',
    swatches: ['#18181B', '#B82924', '#D4D4D8'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F4F4F5"/><g transform="translate(28, 66)"><rect x="0" y="0" width="174" height="74" rx="12" fill="#FFFFFF" stroke="#18181B" stroke-opacity="0.10"/><text x="16" y="26" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">DOSSIERS</text><text x="16" y="56" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="500">102,443</text><rect x="190" y="0" width="174" height="74" rx="12" fill="#FFFFFF" stroke="#18181B" stroke-opacity="0.10"/><text x="206" y="26" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="9.5">APPROVAL</text><text x="206" y="56" fill="#B82924" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="500">89.0%</text></g><g transform="translate(44, 174)"><rect x="0" y="100" width="44" height="90" rx="8" fill="#A1A1AA" fill-opacity="0.55"/><rect x="64" y="64" width="44" height="126" rx="8" fill="#71717A" fill-opacity="0.72"/><rect x="128" y="24" width="44" height="166" rx="8" fill="#18181B"/><rect x="192" y="54" width="44" height="136" rx="8" fill="#B82924"/><rect x="256" y="84" width="44" height="106" rx="8" fill="#52525B" fill-opacity="0.75"/></g><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">DEBT RATIO 30.9% · STREAMLIT</text></svg>`,
  },
  {
    id: 5,
    num: '06',
    group: 'data',
    category: 'SQL · MongoDB',
    isLab: false,
    shortTag: 'NOSQL',
    details: ['DB: SQLite (ClassicModels) → MongoDB (3 collections)', 'WORK: 10 complex SQL queries → Aggregation Pipelines'],
    url: 'https://bilalkhajob-ai.github.io/Website-Resume/fichier_migration_0501.html',
    swatches: ['#18181B', '#71717A', '#E4E4E7'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F2F2F3"/><rect x="28" y="114" width="128" height="168" rx="12" fill="#FFFFFF" stroke="#18181B" stroke-opacity="0.12"/><text x="42" y="142" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">SQLITE (8 tables)</text><text x="42" y="172" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="10">orders</text><text x="42" y="194" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="10">orderdetails</text><text x="42" y="216" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="10">customers</text><text x="42" y="238" fill="#121213" font-family="IBM Plex Mono, monospace" font-size="10">employees</text><text x="42" y="260" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">+4 joins</text><line x1="164" y1="198" x2="220" y2="198" stroke="#B82924" stroke-width="1.6" stroke-dasharray="4 3"/><rect x="228" y="102" width="164" height="52" rx="10" fill="#18181B"/><text x="244" y="133" fill="#F4F4F5" font-family="IBM Plex Mono, monospace" font-size="11">{ customers }</text><rect x="228" y="172" width="164" height="52" rx="10" fill="#3F3F46"/><text x="244" y="203" fill="#F4F4F5" font-family="IBM Plex Mono, monospace" font-size="11">{ orders[] }</text><rect x="228" y="242" width="164" height="52" rx="10" fill="#B82924"/><text x="244" y="273" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="11">{ employees }</text><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">10 AGGREGATION PIPELINES</text></svg>`,
  },
  {
    id: 6,
    num: '07',
    group: 'data',
    category: 'Python · Stats',
    isLab: false,
    shortTag: 'EDA',
    details: ['STACK: Python, Pandas, Matplotlib, Seaborn', 'FOCUS: Feature distributions, correlations & segmentation'],
    url: 'https://bilalkhajob-ai.github.io/Website-Resume/Projet_pyhton.html',
    swatches: ['#18181B', '#B82924', '#D4D4D8'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F5F5F4"/><text x="34" y="76" fill="#66666B" font-family="IBM Plex Mono, monospace" font-size="10">CORRELATION MATRIX · STATLOG</text><g transform="translate(48, 96)"><rect x="0" y="0" width="76" height="62" rx="6" fill="#18181B"/><rect x="82" y="0" width="76" height="62" rx="6" fill="#71717A" fill-opacity="0.55"/><rect x="164" y="0" width="76" height="62" rx="6" fill="#D4D4D8"/><rect x="246" y="0" width="76" height="62" rx="6" fill="#B82924" fill-opacity="0.86"/><rect x="0" y="68" width="76" height="62" rx="6" fill="#71717A" fill-opacity="0.55"/><rect x="82" y="68" width="76" height="62" rx="6" fill="#18181B"/><rect x="164" y="68" width="76" height="62" rx="6" fill="#E4E4E7"/><rect x="246" y="68" width="76" height="62" rx="6" fill="#B82924" fill-opacity="0.45"/><rect x="0" y="136" width="76" height="62" rx="6" fill="#D4D4D8"/><rect x="82" y="136" width="76" height="62" rx="6" fill="#E4E4E7"/><rect x="164" y="136" width="76" height="62" rx="6" fill="#18181B"/><rect x="246" y="136" width="76" height="62" rx="6" fill="#A1A1AA" fill-opacity="0.5"/><rect x="0" y="204" width="76" height="62" rx="6" fill="#B82924" fill-opacity="0.86"/><rect x="82" y="204" width="76" height="62" rx="6" fill="#B82924" fill-opacity="0.45"/><rect x="164" y="204" width="76" height="62" rx="6" fill="#A1A1AA" fill-opacity="0.5"/><rect x="246" y="204" width="76" height="62" rx="6" fill="#18181B"/></g><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">STATLOG CREDIT · PANDAS EDA</text></svg>`,
  },
  {
    id: 7,
    num: '08',
    group: 'data',
    category: 'R · ggplot2',
    isLab: false,
    shortTag: '800+ DATA',
    details: ['STACK: R, RStudio, dplyr, ggplot2', 'SCOPE: 800+ Pokémon combat metrics & generational study'],
    url: 'https://bilalkhajob-ai.github.io/Website-Resume/rapport.pdf',
    swatches: ['#B82924', '#18181B', '#D4D4D8'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F4F4F3"/><g stroke="#18181B" stroke-opacity="0.14" stroke-width="1"><line x1="48" y1="340" x2="372" y2="340"/><line x1="48" y1="88" x2="48" y2="340"/></g><g fill="#71717A" fill-opacity="0.65"><circle cx="96" cy="290" r="4"/><circle cx="118" cy="272" r="4"/><circle cx="144" cy="264" r="4"/><circle cx="162" cy="242" r="4"/><circle cx="188" cy="248" r="4"/><circle cx="212" cy="218" r="4"/><circle cx="230" cy="226" r="4"/><circle cx="252" cy="198" r="4"/><circle cx="134" cy="296" r="4"/><circle cx="176" cy="270" r="4"/><circle cx="222" cy="244" r="4"/></g><g fill="#B82924"><circle cx="294" cy="146" r="5.5"/><circle cx="318" cy="132" r="5.5"/><circle cx="338" cy="118" r="5.5"/><circle cx="308" cy="166" r="5.5"/><circle cx="348" cy="142" r="5.5"/></g><line x1="78" y1="304" x2="356" y2="122" stroke="#18181B" stroke-width="1.3" stroke-dasharray="4 4"/><text x="274" y="102" fill="#B82924" font-family="IBM Plex Mono, monospace" font-size="10">LEGENDARY</text><text x="28" y="408" fill="#18181B" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">R · GGPLOT2 · 800+ DATASET</text></svg>`,
  },
];

function getAllProjects() {
  const tr = I18N[currentLang].projects;
  return PROJECT_BASE.map((base, i) => ({ ...base, ...tr[i] }));
}

/* =========================================================
   4. 3D Fanned Coverflow Stage + Filter + 2D Canvas
   ========================================================= */
let activeFilter = 'all';
let currentIdx = 0;

const cfStage = document.getElementById('coverflow-stage');
const cfDots = document.getElementById('cf-dots');
const cfNum = document.getElementById('cf-num');
const cfCat = document.getElementById('cf-cat');
const cfStatus = document.getElementById('cf-status');
const cfTitle = document.getElementById('cf-title');
const cfBlurb = document.getElementById('cf-blurb');
const cfSwatches = document.getElementById('cf-swatches');
const cfOpenBtn = document.getElementById('cf-open-btn');
const cfPrev = document.getElementById('cf-prev');
const cfNext = document.getElementById('cf-next');
const spatialWorld = document.getElementById('spatial-world');

function getFilteredProjects() {
  const all = getAllProjects();
  return activeFilter === 'all' ? all : all.filter((p) => p.group === activeFilter);
}

function mountCoverflow() {
  const list = getFilteredProjects();
  if (currentIdx >= list.length) currentIdx = 0;

  cfStage.innerHTML = list
    .map(
      (p, i) => `
      <button type="button" class="cf-card" data-list-idx="${i}">
        ${p.art}
        <span class="cf-card__badge ${p.isLab ? 'cf-card__badge--lab' : ''}">${p.num} · ${p.shortTag}</span>
        <div class="cf-card__sheen"></div>
      </button>`
    )
    .join('');

  cfDots.innerHTML = list
    .map((_, i) => `<button type="button" class="cf-dot-btn" data-dot-idx="${i}" aria-label="Slide ${i + 1}"></button>`)
    .join('');

  cfDots.querySelectorAll('.cf-dot-btn').forEach((dot) => {
    dot.addEventListener('click', () => {
      currentIdx = Number(dot.dataset.dotIdx);
      updateCoverflowPositions();
    });
  });

  cfStage.querySelectorAll('.cf-card').forEach((card) => {
    const idx = Number(card.dataset.listIdx);
    const sheen = card.querySelector('.cf-card__sheen');

    card.addEventListener('click', () => {
      if (cfDragMoved) {
        cfDragMoved = false;
        return;
      }
      if (idx === currentIdx) openSheet(getFilteredProjects()[idx]);
      else {
        currentIdx = idx;
        updateCoverflowPositions();
      }
    });

    card.addEventListener('pointermove', (e) => {
      if (idx !== currentIdx) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotY = (px - 0.5) * 12;
      const rotX = (0.5 - py) * 12;
      card.classList.add('is-tilting');
      card.style.transform = `translate3d(0, 0, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
      if (sheen) {
        sheen.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.28), transparent 58%)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });

  updateCoverflowPositions();
}

function updateCoverflowPositions() {
  const list = getFilteredProjects();
  const len = list.length;
  currentIdx = ((currentIdx % len) + len) % len;

  cfStage.querySelectorAll('.cf-card').forEach((card, i) => {
    card.classList.remove('is-center', 'is-prev', 'is-next', 'is-far-prev', 'is-far-next', 'is-tilting');
    card.style.transform = '';
    const diff = (i - currentIdx + len) % len;
    if (diff === 0) card.classList.add('is-center');
    else if (diff === 1) card.classList.add('is-next');
    else if (diff === len - 1) card.classList.add('is-prev');
    else if (diff > len / 2) card.classList.add('is-far-prev');
    else card.classList.add('is-far-next');
  });

  cfDots.querySelectorAll('.cf-dot-btn').forEach((dot, i) => {
    dot.classList.toggle('is-active', i === currentIdx);
  });

  const p = list[currentIdx];
  cfNum.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(len).padStart(2, '0')}`;
  cfCat.textContent = p.category;
  cfStatus.textContent = p.status;
  cfTitle.textContent = p.title;
  cfBlurb.textContent = p.blurb;
  cfSwatches.innerHTML = p.swatches
    .map((c) => `<span class="swatch" style="background:${c}"></span>`)
    .join('');

  if (typeof window.anime === 'function') {
    window.anime({
      targets: [cfTitle, cfBlurb],
      opacity: [0.25, 1],
      translateY: [6, 0],
      duration: 300,
      easing: 'cubicBezier(0.22, 1, 0.36, 1)',
    });
  }
}

cfPrev?.addEventListener('click', () => {
  currentIdx -= 1;
  updateCoverflowPositions();
});
cfNext?.addEventListener('click', () => {
  currentIdx += 1;
  updateCoverflowPositions();
});
cfOpenBtn?.addEventListener('click', () => openSheet(getFilteredProjects()[currentIdx]));

let swipeStartX = 0;
cfStage?.addEventListener('touchstart', (e) => {
  swipeStartX = e.touches[0].clientX;
}, { passive: true });
cfStage?.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(dx) > 40) {
    currentIdx += dx < 0 ? 1 : -1;
    updateCoverflowPositions();
  }
});

// Fluid Trackpad two-finger horizontal swipe + pointer drag on Projects Coverflow
const cfContainer = document.getElementById('coverflow');
let wheelAccumX = 0;
let wheelLocked = false;
let wheelPrevAbsX = 0;
let wheelLastStepTime = 0;
let wheelIdleTimer = null;

function applyLiveCardNudge(px) {
  const center = cfStage?.querySelector('.cf-card.is-center');
  if (!center) return;
  if (px === 0) {
    center.classList.remove('is-dragging');
    center.style.transform = '';
    return;
  }
  const clamped = Math.max(-52, Math.min(52, px));
  const rotY = -clamped * 0.14;
  center.classList.add('is-dragging');
  center.style.transform = `translate3d(${clamped}px, 0, 0) rotateY(${rotY}deg) scale(0.99)`;
}

cfContainer?.addEventListener(
  'wheel',
  (e) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX <= absY * 1.1 || absX < 2.5) return;
    e.preventDefault();

    const now = performance.now();
    clearTimeout(wheelIdleTimer);
    wheelIdleTimer = setTimeout(() => {
      wheelAccumX = 0;
      wheelLocked = false;
      wheelPrevAbsX = 0;
      applyLiveCardNudge(0);
    }, 110);

    // Unlock immediately if a fresh acceleration flick begins after 170ms
    if (wheelLocked) {
      if (now - wheelLastStepTime > 170 && absX > wheelPrevAbsX + 7) {
        wheelLocked = false;
        wheelAccumX = 0;
      } else {
        wheelPrevAbsX = absX;
        return;
      }
    }

    wheelPrevAbsX = absX;
    wheelAccumX += e.deltaX;
    applyLiveCardNudge(-wheelAccumX * 0.65);

    if (Math.abs(wheelAccumX) >= 26) {
      const dir = wheelAccumX > 0 ? 1 : -1;
      applyLiveCardNudge(0);
      currentIdx += dir;
      updateCoverflowPositions();
      wheelAccumX = 0;
      wheelLocked = true;
      wheelLastStepTime = now;
    }
  },
  { passive: false }
);

// Direct horizontal pointer drag on Coverflow stage (mouse or touch)
let cfDragActive = false;
let cfDragStartX = 0;
let cfDragMoved = false;

cfStage?.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return; // handled by touch swipe
  cfDragActive = true;
  cfDragMoved = false;
  cfDragStartX = e.clientX;
});

window.addEventListener('pointermove', (e) => {
  if (!cfDragActive) return;
  const dx = e.clientX - cfDragStartX;
  if (Math.abs(dx) > 6) {
    cfDragMoved = true;
    applyLiveCardNudge(dx * 0.42);
  }
}, { passive: true });

window.addEventListener('pointerup', (e) => {
  if (!cfDragActive) return;
  const dx = e.clientX - cfDragStartX;
  cfDragActive = false;
  applyLiveCardNudge(0);
  if (cfDragMoved && Math.abs(dx) > 42) {
    currentIdx += dx < 0 ? 1 : -1;
    updateCoverflowPositions();
  }
});

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (
    sheetBackdrop?.classList.contains('is-open') ||
    spatialOverlay?.classList.contains('is-open')
  ) return;
  if (e.key === 'ArrowRight') {
    currentIdx += 1;
    updateCoverflowPositions();
  } else if (e.key === 'ArrowLeft') {
    currentIdx -= 1;
    updateCoverflowPositions();
  }
});

document.querySelectorAll('.filter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    activeFilter = tab.dataset.filter;
    currentIdx = 0;
    mountCoverflow();
  });
});

const SPATIAL_POS = [
  { x: -420, y: -230 },
  { x: -130, y: -260 },
  { x: 165, y: -215 },
  { x: 430, y: -120 },
  { x: -390, y: 90 },
  { x: -110, y: 120 },
  { x: 170, y: 95 },
  { x: 430, y: 170 },
];

function renderSpatialWorld() {
  const all = getAllProjects();
  spatialWorld.innerHTML = all
    .map(
      (p, i) => `
    <button type="button" class="spatial-card" data-id="${p.id}" style="left:${SPATIAL_POS[i].x}px; top:${SPATIAL_POS[i].y}px;">
      <div class="spatial-card__art">${p.art}</div>
      <div class="spatial-card__cap">
        <span>${p.title}</span>
        <span class="pi-tag ${p.isLab ? 'pi-tag--lab' : ''}">${p.num}</span>
      </div>
    </button>`
    )
    .join('');

  spatialWorld.querySelectorAll('.spatial-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (moved) return;
      openSheet(getAllProjects()[Number(card.dataset.id)]);
    });
  });
}

/* Language & Theme Hooks */
let wireMeshMaterialRef = null;
let seonAsciiApi = null;
let activeLabSpecIdx = 0;
let visionLabApi = null;
const LAB_ACCENTS = ['#ff4d8d', '#ffb830', '#38d9ff'];

function syncLabCopy(idx) {
  activeLabSpecIdx = idx;
  const specs = I18N[currentLang]?.labSpecs || I18N.en.labSpecs;
  const info = specs[idx] || specs[0];
  const metricEl = document.getElementById('lab-metric');
  const titleEl = document.getElementById('lab-spec-title');
  const noteEl = document.getElementById('lab-spec-note');
  const dotEl = document.getElementById('lab-bar-dot');
  if (metricEl) metricEl.textContent = info.metric;
  if (titleEl) titleEl.textContent = info.title;
  if (noteEl) noteEl.textContent = info.note;
  if (dotEl) dotEl.style.background = LAB_ACCENTS[idx] || LAB_ACCENTS[0];
  document.querySelectorAll('.lab-pill').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.spec) === idx);
  });
}

function applyLanguage(lang) {
  currentLang = I18N[lang] ? lang : 'en';
  const dict = I18N[currentLang];
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (dict[key]) el.innerHTML = dict[key];
  });

  const emailIn = document.getElementById('cf-email');
  const subjIn = document.getElementById('cf-subject');
  const msgIn = document.getElementById('cf-message');
  if (emailIn && dict.fieldEmailPlaceholder) emailIn.placeholder = dict.fieldEmailPlaceholder;
  if (subjIn && dict.fieldSubjectPlaceholder) subjIn.placeholder = dict.fieldSubjectPlaceholder;
  if (msgIn && dict.fieldMessagePlaceholder) msgIn.placeholder = dict.fieldMessagePlaceholder;

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lang === currentLang);
  });

  mountCoverflow();
  renderSpatialWorld();
  syncLabCopy(activeLabSpecIdx);
  if (seonAsciiApi) seonAsciiApi.setLanguage(currentLang);
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang);
  });
});

function initDefaultLanguage() {
  // Always default cleanly to English for every visitor (optional ?lang= query override)
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  applyLanguage(urlLang && I18N[urlLang] ? urlLang : 'en');
}

const themeBtn = document.getElementById('theme-toggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('bilal-theme', theme); } catch {}
  if (wireMeshMaterialRef) {
    wireMeshMaterialRef.color.setHex(theme === 'dark' ? 0xe4e4e7 : 0x18181b);
  }
  if (seonAsciiApi) seonAsciiApi.setTheme(theme === 'dark');
}

const savedTheme = (() => {
  try { return localStorage.getItem('bilal-theme'); } catch { return null; }
})();
if (savedTheme === 'dark') applyTheme('dark');

themeBtn?.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyTheme(isDark ? 'light' : 'dark');
});

mountCoverflow();
renderSpatialWorld();

/* =========================================================
   5. Project Detail Sheet & 2D Spatial Canvas
   ========================================================= */
const sheetBackdrop = document.getElementById('sheet-backdrop');
const sheetClose = document.getElementById('sheet-close');
const sheetMetaTop = document.getElementById('sheet-meta-top');
const sheetArt = document.getElementById('sheet-art');
const sheetTitle = document.getElementById('sheet-title');
const sheetDesc = document.getElementById('sheet-desc');
const sheetDetails = document.getElementById('sheet-details');
const sheetFooter = document.getElementById('sheet-footer');

function openSheet(p) {
  const dict = I18N[currentLang];
  sheetMetaTop.textContent = `${p.num} · ${p.category} · ${p.status}`;
  sheetArt.innerHTML = p.art;
  sheetTitle.textContent = p.title;
  sheetDesc.textContent = p.longDesc;
  sheetDetails.innerHTML = p.details.map((d) => `<span>${d}</span>`).join('');
  sheetFooter.innerHTML = p.url
    ? `<a href="${p.url}" target="_blank" rel="noopener">${dict.openLink}</a>`
    : `<span class="lab-note">${dict.labNote}</span>`;
  sheetBackdrop.classList.add('is-open');
  sheetBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('has-modal-open');
}

function closeSheet() {
  if (document.activeElement instanceof HTMLElement && sheetBackdrop.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  sheetBackdrop.classList.remove('is-open');
  sheetBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  document.body.classList.remove('has-modal-open');
}

sheetClose?.addEventListener('click', closeSheet);
sheetBackdrop?.addEventListener('click', (e) => {
  if (e.target === sheetBackdrop) closeSheet();
});

const spatialOverlay = document.getElementById('spatial-overlay');
const spatialStage = document.getElementById('spatial-stage');
const openCanvasBtns = [
  document.getElementById('open-canvas-btn'),
  document.getElementById('open-canvas-btn-2'),
];
const closeCanvasBtn = document.getElementById('close-canvas-btn');

let panX = 0, panY = 0, dragging = false, moved = false, startX = 0, startY = 0;

function applyPan() {
  spatialWorld.style.transform = `translate3d(${panX}px, ${panY}px, 0)`;
}

spatialStage.addEventListener('pointerdown', (e) => {
  dragging = true;
  moved = false;
  startX = e.clientX - panX;
  startY = e.clientY - panY;
});

window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const nx = e.clientX - startX;
  const ny = e.clientY - startY;
  if (Math.hypot(nx - panX, ny - panY) > 4) moved = true;
  panX = Math.max(-460, Math.min(460, nx));
  panY = Math.max(-340, Math.min(340, ny));
  applyPan();
});

window.addEventListener('pointerup', () => { dragging = false; });

function openSpatial() {
  panX = 0; panY = 0; applyPan();
  spatialOverlay.classList.add('is-open');
  spatialOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.body.classList.add('has-modal-open');
}

function closeSpatial() {
  if (document.activeElement instanceof HTMLElement && spatialOverlay.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  spatialOverlay.classList.remove('is-open');
  spatialOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  document.body.classList.remove('has-modal-open');
}

openCanvasBtns.forEach((b) => b?.addEventListener('click', openSpatial));
closeCanvasBtn?.addEventListener('click', closeSpatial);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (sheetBackdrop.classList.contains('is-open')) closeSheet();
    else if (spatialOverlay.classList.contains('is-open')) closeSpatial();
  }
});

/* =========================================================
   6. Custom Cursor + Native Zero-Lag Scroll Progress
   ========================================================= */
function initCustomCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dot = document.getElementById('cursor-dot');
  if (!dot) return;

  let active = false;
  window.addEventListener('pointermove', (e) => {
    if (!active) {
      active = true;
      document.body.classList.add('has-custom-cursor');
    }
    const overTextInput = Boolean(e.target.closest('input, textarea'));
    dot.style.opacity = overTextInput ? '0' : '1';
    dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    const interactive = Boolean(e.target.closest('a, button, canvas'));
    dot.classList.toggle('is-hover', interactive);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    if (active) dot.style.opacity = '1';
  });
}
initCustomCursor();

const progressBar = document.getElementById('scroll-progress');
const hlLeft = document.getElementById('hl-left');
const hlRight = document.getElementById('hl-right');
let scrollRotationBoost = 0;

window.addEventListener(
  'scroll',
  () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;

    if (window.innerWidth > 1040 && window.scrollY < window.innerHeight) {
      const shift = Math.min(44, window.scrollY * 0.08);
      if (hlLeft) hlLeft.style.transform = `translate3d(${-shift}px, 0, 0)`;
      if (hlRight) hlRight.style.transform = `translate3d(${shift}px, 0, 0)`;
      scrollRotationBoost = window.scrollY * 0.0025;
    } else {
      if (hlLeft) hlLeft.style.transform = '';
      if (hlRight) hlRight.style.transform = '';
    }
  },
  { passive: true }
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.01 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

window.addEventListener('hashchange', () => {
  const id = window.location.hash.slice(1);
  const target = id ? document.getElementById(id) : null;
  if (target?.classList.contains('reveal')) target.classList.add('is-revealed');
});

/* =========================================================
   7. Restored Liquid Chrome TorusKnot + High-Res Sobel ASCII
      + Mini 3D Prism & Halo Ring (Auto-paused offscreen)
   ========================================================= */
function makeStudioRenderer(canvas, w, h) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  if (w && h) renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  return { renderer, scene };
}

function initHeroSculpture() {
  const canvas = document.getElementById('sculpture-canvas');
  const fxCanvas = document.getElementById('sculpture-fx-canvas');
  const stage = document.getElementById('hero-stage');
  const hero = document.getElementById('hero');
  if (!canvas || !hero || !stage) return;
  const ctx = makeStudioRenderer(canvas);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  // Restored signature sculptural TorusKnot
  const geometry = new THREE.TorusKnotGeometry(0.95, 0.29, 180, 32, 2, 3);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0f0f2,
    metalness: 1.0,
    roughness: 0.06,
    iridescence: 0.88,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [120, 420],
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const crimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0xb82924,
    metalness: 0.35,
    roughness: 0.1,
    iridescence: 0.9,
    iridescenceIOR: 1.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const meshMat = new THREE.MeshBasicMaterial({
    color: document.documentElement.getAttribute('data-theme') === 'dark' ? 0xe4e4e7 : 0x18181b,
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  });
  wireMeshMaterialRef = meshMat;

  // 0: Chrome, 1: High-Res Sobel ASCII, 2: Crimson Lacquer, 3: Wireframe Mesh
  const finishes = [
    { mode: '3d', mat: chromeMat },
    { mode: 'ascii', mat: chromeMat },
    { mode: '3d', mat: crimsonMat },
    { mode: '3d', mat: meshMat },
  ];

  let finishIdx = 0;
  const sculpture = new THREE.Mesh(geometry, finishes[0].mat);
  scene.add(sculpture);

  const modeButtons = document.querySelectorAll('.smode-btn[data-finish]');
  function setFinish(idx) {
    finishIdx = ((idx % finishes.length) + finishes.length) % finishes.length;
    const f = finishes[finishIdx];
    sculpture.material = f.mat;
    const useAscii = f.mode === 'ascii';
    canvas.classList.toggle('is-hidden-for-fx', useAscii);
    fxCanvas?.classList.toggle('is-active', useAscii);
    modeButtons.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.finish) === finishIdx));
  }

  canvas.addEventListener('click', () => setFinish(finishIdx + 1));
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setFinish(Number(btn.dataset.finish));
    });
  });

  // Upgraded High-Res Sobel-Edge 3D ASCII Renderer (Desktop + Mobile)
  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const ASCII_3D_RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@";
  let lumBuf = new Float32Array(0);
  let alphaBuf = new Uint8Array(0);

  function render3DAscii() {
    if (!fxCanvas || !fxCtx) return;
    const W = fxCanvas.width;
    const H = fxCanvas.height;
    if (W < 4 || H < 4) return;
    const mobile = window.innerWidth <= 820;
    const cols = mobile ? 70 : 148;
    const rows = Math.max(28, Math.round(cols * (H / W) * 0.58));

    if (sampleCanvas.width !== cols || sampleCanvas.height !== rows) {
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
      lumBuf = new Float32Array(cols * rows);
      alphaBuf = new Uint8Array(cols * rows);
    }

    sampleCtx.clearRect(0, 0, cols, rows);
    sampleCtx.drawImage(renderer.domElement, 0, 0, cols, rows);
    const data = sampleCtx.getImageData(0, 0, cols, rows).data;

    const count = cols * rows;
    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      alphaBuf[i] = data[idx + 3];
      lumBuf[i] = (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) / 255;
    }

    fxCtx.clearRect(0, 0, W, H);
    const cw = W / cols;
    const ch = H / rows;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const fontSize = Math.max(8, Math.round(ch * 1.06));
    fxCtx.font = `500 ${fontSize}px "IBM Plex Mono", monospace`;
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';

    const rampMax = ASCII_3D_RAMP.length - 1;
    const sealColor = isDark ? '#E0473E' : '#B82924';
    const hiColor = isDark ? '#F4F4F5' : '#121213';
    const midColor = isDark ? '#A1A1AA' : '#4A4A50';
    const lowColor = isDark ? '#52525B' : '#96969E';

    for (let y = 0; y < rows; y++) {
      const py = y * ch + ch * 0.5;
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (alphaBuf[i] < 24) continue;
        const lum = lumBuf[i];
        let glyph = null;

        // Sobel directional edge glyphs along sculpture ridges & silhouettes
        if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) {
          const tl = lumBuf[(y - 1) * cols + (x - 1)];
          const tc = lumBuf[(y - 1) * cols + x];
          const tr = lumBuf[(y - 1) * cols + (x + 1)];
          const ml = lumBuf[y * cols + (x - 1)];
          const mr = lumBuf[y * cols + (x + 1)];
          const bl = lumBuf[(y + 1) * cols + (x - 1)];
          const bc = lumBuf[(y + 1) * cols + x];
          const br = lumBuf[(y + 1) * cols + (x + 1)];

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const mag = Math.hypot(gx, gy);

          if (mag > 0.95) {
            const angle = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
            if (angle < 22.5 || angle >= 157.5) glyph = '|';
            else if (angle < 67.5) glyph = '/';
            else if (angle < 112.5) glyph = '-';
            else glyph = '\\';
          }
        }

        if (!glyph) {
          // On light theme, deeper folds map to denser ink; on dark theme, bright reflections map to dense light
          const density = isDark ? lum : 1 - lum * 0.72;
          const rIdx = Math.min(rampMax, Math.max(1, Math.floor(Math.pow(density, 0.92) * rampMax)));
          glyph = ASCII_3D_RAMP[rIdx];
        }

        if (lum > 0.86) fxCtx.fillStyle = sealColor;
        else if (lum > 0.52) fxCtx.fillStyle = hiColor;
        else if (lum > 0.25) fxCtx.fillStyle = midColor;
        else fxCtx.fillStyle = lowColor;

        fxCtx.fillText(glyph, x * cw + cw * 0.5, py);
      }
    }
  }

  function resize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    if (fxCanvas) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
    }
    camera.aspect = w / h;
    const isNarrow = window.innerWidth <= 1040;
    camera.position.z = isNarrow ? 6.2 : 7.8;
    sculpture.scale.setScalar(isNarrow ? 0.82 : 0.68);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let mouseX = 0, mouseY = 0;
  const hudEl = document.getElementById('hero-hud');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    mouseX = (nx - 0.5) * 0.9;
    mouseY = (ny - 0.5) * 0.9;
    if (hudEl) {
      hudEl.textContent = `X ${nx.toFixed(3)} · Y ${ny.toFixed(3)}`;
    }
  }, { passive: true });

  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(hero);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let baseRotY = 0;
  let frameCount = 0;
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    baseRotY += reduced ? 0.001 : 0.0045;
    sculpture.rotation.y = baseRotY + scrollRotationBoost;
    sculpture.rotation.x += (mouseY * 0.65 - sculpture.rotation.x) * 0.04;
    sculpture.rotation.z += (-mouseX * 0.42 - sculpture.rotation.z) * 0.04;
    renderer.render(scene, camera);

    if (finishes[finishIdx].mode === 'ascii') {
      frameCount++;
      if (frameCount % 2 === 0) render3DAscii();
    }
  }
  animate();
}

function initMiniPrism() {
  const canvas = document.getElementById('mini-prism-canvas');
  if (!canvas || window.innerWidth <= 820) return;
  const ctx = makeStudioRenderer(canvas, 148, 148);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 3.8;

  const prism = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f4f5, metalness: 0.88, roughness: 0.08, iridescence: 1.0, iridescenceIOR: 1.38, clearcoat: 1.0 })
  );
  scene.add(prism);

  const wire = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.18, 0),
    new THREE.MeshBasicMaterial({ color: 0xb82924, wireframe: true, transparent: true, opacity: 0.28 })
  );
  scene.add(wire);

  let visible = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(canvas);
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    prism.rotation.y += 0.008;
    prism.rotation.x += 0.004;
    wire.rotation.y -= 0.005;
    wire.rotation.z += 0.003;
    renderer.render(scene, camera);
  }
  animate();
}

function initHaloRing() {
  const canvas = document.getElementById('halo-3d-canvas');
  if (!canvas) return;
  const ctx = makeStudioRenderer(canvas, 50, 50);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 3.4;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.2, 20, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xf0f0f2, metalness: 1.0, roughness: 0.08, iridescence: 0.85, clearcoat: 1.0 })
  );
  scene.add(ring);

  let visible = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(canvas);
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    ring.rotation.x += 0.012;
    ring.rotation.y += 0.015;
    renderer.render(scene, camera);
  }
  animate();
}

initHeroSculpture();
initMiniPrism();
initHaloRing();

/* =========================================================
   8. SEON-Engine Language-Adaptive Interactive ASCII Stage
      - KO / EN : Korean Hanok & Pine (Hangul whispers)
      - FR      : Paris Eiffel Tower & Seine (Editorial whispers)
      - ZH-Hans : Chinese Huangshan Pine (Hanzi whispers)
      - JA      : Mount Fuji & Torii (Kanji whispers)
      * Mathematically perfect circular crimson sun in pixel space
      * Balanced vertical crop so landmarks never clip
   ========================================================= */
function initSeonAsciiStage() {
  const canvas = document.getElementById('seon-ascii-canvas');
  const labelEl = document.getElementById('ascii-scene-name');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  const INK_RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@";
  const SCENES = {
    korean: {
      src: 'assets/art-korean-hanok.jpg',
      label: 'seoul-hanok.ascii',
      whispers: ['선', '숨', '결', '산', '빛'],
      cropY: 0.42,
      sun: { x: 0.725, y: 0.37, r: 0.044 },
    },
    paris: {
      src: 'assets/art-paris-mist.jpg',
      label: 'paris-eiffel.ascii',
      whispers: ['·', '°', '*', '光', '美'],
      cropY: 0.34,
      sun: { x: 0.28, y: 0.30, r: 0.046 },
    },
    chinese: {
      src: 'assets/art-chinese-pine.jpg',
      label: 'huangshan-pine.ascii',
      whispers: ['松', '山', '墨', '韵', '光'],
      cropY: 0.38,
      sun: { x: 0.402, y: 0.25, r: 0.040 },
    },
    cantonese: {
      src: 'assets/art-hongkong-harbour.jpg',
      label: 'hongkong-harbour.ascii',
      whispers: ['港', '山', '海', '光', '美'],
      cropY: 0.42,
      sun: { x: 0.22, y: 0.24, r: 0.044 },
    },
    japan: {
      src: 'assets/art-japan-fuji.jpg',
      label: 'mt-fuji.ascii',
      whispers: ['山', '風', '光', '美', '静'],
      cropY: 0.44,
      sun: { x: 0.16, y: 0.26, r: 0.044 },
    },
  };

  const clampVal = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerpVal = (a, b, t) => a + (b - a) * t;
  const mixRgb = (c1, c2, t) => {
    const k = clampVal(t, 0, 1);
    return `rgb(${Math.round(lerpVal(c1[0], c2[0], k))},${Math.round(lerpVal(c1[1], c2[1], k))},${Math.round(lerpVal(c1[2], c2[2], k))})`;
  };

  function buildToneLut(isDark) {
    const steps = 32;
    const inkLut = [];
    const pineLut = [];
    for (let i = 0; i < steps; i++) {
      const d = i / (steps - 1);
      if (isDark) {
        inkLut.push(mixRgb([54, 54, 62], [244, 244, 247], Math.pow(d, 0.82)));
        pineLut.push(mixRgb([58, 64, 62], [224, 234, 228], Math.pow(d, 0.85)));
      } else {
        inkLut.push(mixRgb([208, 208, 214], [14, 14, 16], Math.pow(d, 0.78)));
        pineLut.push(mixRgb([184, 188, 186], [24, 34, 30], Math.pow(d, 0.80)));
      }
    }
    return {
      inkLut,
      pineLut,
      bg: isDark ? '#101013' : '#F6F6F5',
      rule: isDark ? 'rgba(242, 242, 244, 0.028)' : 'rgba(18, 18, 19, 0.028)',
      redMain: isDark ? '#E0473E' : '#B82924',
      redEdge: isDark ? 'rgba(224, 71, 62, 0.65)' : 'rgba(184, 41, 36, 0.65)',
      redSoft: isDark ? 'rgba(224, 71, 62, 0.70)' : 'rgba(184, 41, 36, 0.70)',
      faintRipple: isDark ? '#484852' : '#B4B4BC',
    };
  }

  let isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  let themeColors = buildToneLut(isDark);
  let activeKey = 'korean';
  const imgCache = {};
  let sampledGrid = null;

  function loadSceneImage(key) {
    if (imgCache[key]) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = SCENES[key].src;
    img.onload = () => {
      imgCache[key] = img;
      if (activeKey === key) sampledGrid = null;
    };
  }

  loadSceneImage('korean');

  let width = 0, height = 0, cols = 0, rows = 0;
  let cellW = 4.7, cellH = 7.8, fontSize = 7.8;
  let isMobile = false, isLowPower = false, isVisible = false;
  let lastDrawTime = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hwCores = navigator.hardwareConcurrency || 4;

  const pointer = { x: -1000, y: -1000, active: false, smoothX: -1000, smoothY: -1000 };
  const petals = Array.from({ length: 7 }, (_, i) => ({
    x: ((i * 23 + 11) % 100) / 100,
    y: ((i * 37 + 5) % 68) / 100,
    vx: -0.009 - (i % 3) * 0.003,
    vy: 0.007 + (i % 4) * 0.0025,
    ch: i % 3 === 0 ? '*' : i % 2 === 0 ? '·' : '°',
    phase: i * 1.3,
  }));

  function sampleImageToGrid(targetCols, targetRows) {
    const img = imgCache[activeKey];
    if (!img || targetCols <= 0 || targetRows <= 0) return;

    const off = document.createElement('canvas');
    off.width = targetCols;
    off.height = targetRows;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    const sceneDef = SCENES[activeKey];
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const gridAspect = (targetCols * cellW) / (targetRows * cellH);
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgAspect > gridAspect) {
      sw = img.naturalHeight * gridAspect;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / gridAspect;
      sy = (img.naturalHeight - sh) * sceneDef.cropY;
    }

    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, targetCols, targetRows);
    const data = octx.getImageData(0, 0, targetCols, targetRows).data;

    const count = targetCols * targetRows;
    const lumRaw = new Float32Array(count);
    const pineArr = new Uint8Array(count);
    const hist = new Uint32Array(256);

    for (let i = 0; i < count; i++) {
      const idx = i * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      // Neutralize any tiny colored sun dot in source JPEG so our pure circular sun renders cleanly
      const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      lumRaw[i] = l;
      hist[clampVal(Math.floor(l * 255), 0, 255)]++;

      if (g >= r - 6 && g > b + 6 && l < 0.52) {
        pineArr[i] = 1;
      }
    }

    const loTarget = Math.floor(count * 0.015);
    const hiTarget = Math.floor(count * 0.96);
    let acc = 0, loBin = 0, hiBin = 255;
    for (let b = 0; b < 256; b++) {
      acc += hist[b];
      if (acc <= loTarget) loBin = b;
      if (acc <= hiTarget) hiBin = b;
    }
    const minL = loBin / 255;
    const span = Math.max(0.2, (hiBin - loBin) / 255);

    const normLum = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      let v = clampVal((lumRaw[i] - minL) / span, 0, 1);
      v = v < 0.5 ? 2 * v * v * 0.36 + v * 0.64 : 1 - 2 * (1 - v) * (1 - v) * 0.36 - (1 - v) * 0.64;
      normLum[i] = clampVal(v, 0, 1);
    }

    // Mathematically perfect circular crimson sun in pixel-aspect-corrected coordinates
    const gridW = targetCols * cellW;
    const gridH = targetRows * cellH;
    const sunPxX = sceneDef.sun.x * gridW;
    const sunPxY = sceneDef.sun.y * gridH;
    const sunRadiusPx = sceneDef.sun.r * Math.min(gridW, gridH) * 1.12;

    const cells = new Array(count);
    for (let r = 0; r < targetRows; r++) {
      const pyCenter = (r + 0.5) * cellH;
      for (let c = 0; c < targetCols; c++) {
        const i = r * targetCols + c;
        const center = normLum[i];
        let sharp = center;
        let edgeChar = null;

        if (c > 0 && c < targetCols - 1 && r > 0 && r < targetRows - 1) {
          const tl = normLum[(r - 1) * targetCols + (c - 1)];
          const tc = normLum[(r - 1) * targetCols + c];
          const tr = normLum[(r - 1) * targetCols + (c + 1)];
          const ml = normLum[r * targetCols + (c - 1)];
          const mr = normLum[r * targetCols + (c + 1)];
          const bl = normLum[(r + 1) * targetCols + (c - 1)];
          const bc = normLum[(r + 1) * targetCols + c];
          const br = normLum[(r + 1) * targetCols + (c + 1)];

          const blur = (tl + tc + tr + ml + mr + bl + bc + br) / 8;
          sharp = clampVal(center + (center - blur) * 0.95, 0, 1);

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const mag = Math.hypot(gx, gy);

          if (mag > 0.88 && center > 0.16 && center < 0.82) {
            const angle = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
            if (angle < 22.5 || angle >= 157.5) edgeChar = '|';
            else if (angle < 67.5) edgeChar = '/';
            else if (angle < 112.5) edgeChar = '-';
            else edgeChar = '\\';
          }
        }

        const pxCenter = (c + 0.5) * cellW;
        const sunDist = Math.hypot(pxCenter - sunPxX, pyCenter - sunPxY);
        const sunNorm = sunDist / sunRadiusPx;
        // Perfect circular sun only in open sky/mist (behind dark foreground silhouettes)
        let sunRing = 0; // 0: none, 1: inner core, 2: soft crisp circular rim
        if (center > 0.58) {
          if (sunNorm <= 0.78) sunRing = 1;
          else if (sunNorm <= 1.0) sunRing = 2;
        }

        cells[i] = {
          lum: center,
          sharpLum: sharp,
          sunRing,
          isPineFoliage: pineArr[i] === 1,
          isMist: center > 0.68 && center < 0.92 && sunRing === 0,
          edgeChar,
        };
      }
    }
    sampledGrid = { key: activeKey, cols: targetCols, rows: targetRows, cells };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width));
    height = Math.max(200, Math.round(rect.height));
    isMobile = width < 640;
    isLowPower = isMobile || hwCores <= 4;

    if (isMobile) {
      cellW = 4.1;
      cellH = 6.9;
      fontSize = 6.9;
    } else {
      cellW = 4.7;
      cellH = 7.8;
      fontSize = 7.8;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isLowPower ? 1.25 : 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.max(64, Math.floor(width / cellW));
    rows = Math.max(28, Math.floor(height / cellH));
    sampledGrid = null;
    lastDrawTime = 0;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  new IntersectionObserver(
    (entries) => { isVisible = entries[0]?.isIntersecting ?? false; },
    { threshold: 0.02 }
  ).observe(canvas);

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / cellW;
    pointer.y = (e.clientY - rect.top) / cellH;
    pointer.active = true;
  }, { passive: true });
  canvas.addEventListener('pointerleave', () => { pointer.active = false; });

  const startTime = performance.now();
  function drawFrame(now) {
    requestAnimationFrame(drawFrame);
    if (!isVisible || document.visibilityState === 'hidden') return;

    const minInterval = reducedMotion ? 1000 : isLowPower ? 50 : 20;
    if (lastDrawTime > 0 && now - lastDrawTime < minInterval) return;
    lastDrawTime = now;

    const t = reducedMotion ? 0 : (now - startTime) * 0.001;
    if (pointer.active) {
      if (pointer.smoothX < -500) {
        pointer.smoothX = pointer.x;
        pointer.smoothY = pointer.y;
      } else {
        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;
      }
    }

    ctx.fillStyle = themeColors.bg;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = themeColors.rule;
    for (let y = 26; y < height; y += 26) {
      ctx.fillRect(0, y, width, 1);
    }

    if (
      imgCache[activeKey] &&
      (!sampledGrid || sampledGrid.key !== activeKey || sampledGrid.cols !== cols || sampledGrid.rows !== rows)
    ) {
      sampleImageToGrid(cols, rows);
    }

    const grid = sampledGrid;
    if (!grid) {
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = themeColors.redMain;
      ctx.fillText(`loading ${SCENES[activeKey].label} ...`, 20, 30);
      return;
    }

    ctx.font = `600 ${fontSize}px ui-monospace, "IBM Plex Mono", Menlo, monospace`;
    ctx.textBaseline = 'alphabetic';

    const offsetX = (width - cols * cellW) * 0.5;
    const offsetY = (height - rows * cellH) * 0.5;
    const rampMax = INK_RAMP.length - 1;
    const lutMax = themeColors.inkLut.length - 1;
    const whispers = SCENES[activeKey].whispers;

    for (let r = 0; r < rows; r++) {
      const py = offsetY + r * cellH + cellH * 0.84;
      for (let c = 0; c < cols; c++) {
        const cell = grid.cells[r * cols + c];
        const px = offsetX + c * cellW;

        let ripple = 0;
        let dist = 999;
        if (pointer.active && !isMobile) {
          const dx = c - pointer.smoothX;
          const dy = (r - pointer.smoothY) * 1.65;
          dist = Math.hypot(dx, dy);
          if (dist < 16) {
            ripple = Math.sin(dist * 0.55 - t * 3.6) * (1 - dist / 16);
          }
        }

        if (cell.sunRing === 1) {
          ctx.fillStyle = themeColors.redMain;
          ctx.fillText('@', px, py);
          continue;
        }
        if (cell.sunRing === 2) {
          ctx.fillStyle = themeColors.redEdge;
          ctx.fillText('o', px, py);
          continue;
        }

        let darkness = 1 - cell.sharpLum;
        if (cell.isMist && !reducedMotion) {
          darkness += Math.sin(c * 0.065 - t * 0.6 + r * 0.12) * 0.026;
        }
        darkness = clampVal(darkness + ripple * 0.11, 0, 1);

        if (darkness < 0.085) {
          if (ripple > 0.42 && (c + r) % 4 === 0) {
            ctx.fillStyle = themeColors.faintRipple;
            ctx.fillText('·', px, py);
          }
          continue;
        }

        if (
          pointer.active &&
          !isMobile &&
          dist > 4.5 &&
          dist < 8 &&
          ripple > 0.55 &&
          (c * 7 + r * 13) % 29 === 0
        ) {
          ctx.fillStyle = themeColors.redMain;
          ctx.fillText(whispers[(c + r) % whispers.length], px, py);
          continue;
        }

        let ch;
        if (cell.edgeChar && Math.abs(ripple) < 0.35) {
          ch = cell.edgeChar;
        } else {
          const idx = clampVal(Math.floor(Math.pow(darkness, 0.92) * rampMax), 1, rampMax);
          ch = INK_RAMP[idx];
        }

        const toneIdx = clampVal(Math.floor(darkness * lutMax), 0, lutMax);
        ctx.fillStyle = cell.isPineFoliage ? themeColors.pineLut[toneIdx] : themeColors.inkLut[toneIdx];
        ctx.fillText(ch, px, py);
      }
    }

    if (!reducedMotion) {
      ctx.fillStyle = themeColors.redSoft;
      const petalCount = isMobile ? 4 : petals.length;
      for (let i = 0; i < petalCount; i++) {
        const p = petals[i];
        const cx = ((p.x + t * p.vx + 10) % 1) * cols;
        const cy = ((p.y + t * p.vy + Math.sin(t * 0.85 + p.phase) * 0.016 + 10) % 0.78) * rows;
        ctx.fillText(
          p.ch,
          offsetX + Math.floor(cx) * cellW,
          offsetY + Math.floor(cy) * cellH + cellH * 0.84
        );
      }
    }
  }
  requestAnimationFrame(drawFrame);

  return {
    setLanguage(lang) {
      const nextKey =
        lang === 'zh-Hans'
          ? 'chinese'
          : lang === 'yue'
            ? 'cantonese'
            : lang === 'fr'
              ? 'paris'
              : lang === 'ja'
                ? 'japan'
                : 'korean';
      if (nextKey !== activeKey) {
        activeKey = nextKey;
        sampledGrid = null;
        lastDrawTime = 0;
        loadSceneImage(nextKey);
      }
      if (labelEl) labelEl.textContent = SCENES[activeKey].label;
    },
    setTheme(dark) {
      isDark = dark;
      themeColors = buildToneLut(isDark);
      lastDrawTime = 0;
    },
  };
}

/* =========================================================
   10. Direct Contact Form (Honeypot + Timing + Validation)
   ========================================================= */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const statusEl = document.getElementById('contact-status');
  if (!form || !submitBtn || !statusEl) return;

  const mountedAt = Date.now();
  const recipient = ['bilalkhajob', 'gmail.com'].join('@');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setStatus(text, type, fallbackMailto = null) {
    statusEl.textContent = text;
    statusEl.className = `contact-status${type ? ` is-${type}` : ''}`;
    if (fallbackMailto) {
      const a = document.createElement('a');
      a.href = fallbackMailto;
      a.className = 'contact-fallback-link';
      a.textContent = I18N[currentLang].openMailFallback;
      statusEl.appendChild(a);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dict = I18N[currentLang];
    const fd = new FormData(form);
    const honey = String(fd.get('_honey') || '').trim();
    if (honey) {
      setStatus(dict.sentMsg, 'success');
      form.reset();
      return;
    }

    if (Date.now() - mountedAt < 1000) {
      setStatus(dict.errSend, 'error');
      return;
    }

    const senderEmail = String(fd.get('email') || '').trim();
    const subject = String(fd.get('subject') || '').trim();
    const message = String(fd.get('message') || '').trim();

    if (
      !emailRegex.test(senderEmail) ||
      senderEmail.length > 254 ||
      subject.length < 2 ||
      subject.length > 120 ||
      message.length < 4 ||
      message.length > 2000
    ) {
      setStatus(dict.errValidation, 'error');
      return;
    }

    const mailtoFallback = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocal) {
      setStatus(dict.localhostHint, 'success', mailtoFallback);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = dict.sendingBtn;
    setStatus('', '');

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: senderEmail,
          _subject: `[Portfolio] ${subject}`,
          message,
          _honey: '',
          _template: 'table',
        }),
      });
      if (!res.ok) throw new Error('delivery_failed');
      setStatus(dict.sentMsg, 'success');
      form.reset();
    } catch {
      setStatus(dict.errSend, 'error', mailtoFallback);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = I18N[currentLang].sendBtn;
    }
  });
}

function bootEnhancements() {
  seonAsciiApi = initSeonAsciiStage();
  visionLabApi = initVisionBioChamber({
    canvas: document.getElementById('vision-lab-canvas'),
    onSpecimenChange: (idx) => syncLabCopy(idx),
  });
  document.querySelectorAll('.lab-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.spec);
      syncLabCopy(idx);
      visionLabApi?.selectSpecimen(idx);
    });
  });
  document.querySelectorAll('.lab-qbtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lab-qbtn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      visionLabApi?.setRenderMode(btn.dataset.qmode);
    });
  });
  initDefaultLanguage();
  initContactForm();

  if (typeof window.anime === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.anime({
      targets: ['#hl-left', '#hl-right', '.hero__statement', '.hero__controls', '.hero-links'],
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 580,
      delay: window.anime.stagger(60),
      easing: 'cubicBezier(0.22, 1, 0.36, 1)',
    });
  }
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootEnhancements);
else bootEnhancements();
