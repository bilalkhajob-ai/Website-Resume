import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* =========================================================
   1. 5-Language i18n Dictionary (EN · FR · KO · JA · ZH)
   ========================================================= */
const I18N = {
  en: {
    navCanvas: 'Canvas',
    navWork: 'Work',
    navAbout: 'About',
    navContact: 'Contact',
    heroLeft: 'Vision & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      "<strong>Bilal Khafifi Azzaoui.</strong> Master's student in Vision &amp; Intelligent Machines in Paris. Focused on OOP (C++, Python), AI and computer vision applied to cosmetics. Heading to South Korea in 2028.",
    clickShift: 'click to shift',
    workLabel: 'SELECTED WORK & ARCHIVE · 08',
    workHeading: 'Projects &amp; <em>Cosmetics Lab</em>',
    filterAll: 'All (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: 'Beauty Lab (2)',
    filterData: 'Data Science (4)',
    openCanvas: 'Open 2D Canvas ↗',
    openNotes: 'Open notes ↗',
    collectionsLabel: 'Collections · click a folder to browse',
    benchLabel: 'Live data',
    pondHint: 'Move or click to ripple',
    tabModels: 'Models',
    tabDropout: 'Dropout',
    tabLr: 'Learning rate',
    tabBatch: 'Batch size',
    statBestLabel: 'Best accuracy',
    statBestDelta: '+4.52 pts vs Softmax',
    statParamsLabel: 'CNN params',
    statParamsDelta: '10,112 fewer than MLP B',
    statDatasetLabel: 'Test split',
    chartTitles: { models: 'Test accuracy by architecture', dropout: 'Test accuracy by dropout rate', lr: 'Test accuracy by learning rate', batch: 'Test accuracy by batch size' },
    folders: [
      { key: 'ai', title: 'AI, Vision & OOP', count: '2 projects · C++ & Deep Learning' },
      { key: 'beauty', title: 'Cosmetics Lab', count: '2 concepts · Beauty Tech CV' },
      { key: 'data', title: 'Data Science Archive', count: '4 projects · Python, R, SQL, NoSQL' },
    ],
    bgLabel: 'BACKGROUND',
    aboutTitle: 'Software craft meets <em>beauty tech.</em>',
    aboutIntro:
      'After a Bachelor in Data Science and two internships inside French cosmetics companies, I joined the M1 Vision & Intelligent Machines (VMI) program at Université Paris Cité. I care about clean object-oriented architecture, readable code, and building computer vision tools that respect the nuance of real skin and cosmetic formulation.',
    expFleurance:
      'Data & Power BI Intern · Organic cosmetics. Migrated commercial reporting from Excel to Power BI on top of Sage X3 ERP, audited star-schema reliability and built DAX KPIs.',
    expRocher:
      'Market Intelligence Intern · Global cosmetics. Analyzed cosmetic market data and produced competitive trend syntheses for marketing teams.',
    expVmi:
      'Computer Vision, Pattern Recognition, Signal & Image Processing, OOP in C++ & Python. Preparing M2 exchange and a 2028 internship in South Korea.',
    stackLabel: 'STACK',
    elsewhereLabel: 'ELSEWHERE',
    resumeLink: 'Resume (PDF) ↗',
    footerLeft: 'Bilal Khafifi Azzaoui · Paris',
    footerRight: 'Open to 2028 internships in South Korea',
    dragHint: 'DRAG TO EXPLORE · CLICK ANY PIECE',
    openLink: 'Open project ↗',
    labNote: 'In preparation — building this myself soon.',
    copied: 'Copied',
    projects: [
      { title: 'Pattern Recognition Engine', status: 'Shipped · 2026', blurb: 'Modular C++ engine for k-NN, K-Means, and voting classifiers written from scratch for M1 VMI.', longDesc: 'Built for Master 1 Vision & Intelligent Machines at Université Paris Cité. Structured with clean object-oriented C++ separating data pipelines, distance metrics, k-NN / K-Means models, majority voting, and automated test suites.' },
      { title: 'Fashion-MNIST CNN', status: 'Shipped · 2026', blurb: 'Benchmark of Softmax, MLP, and CNN models on 70,000 apparel images with hyperparameter ablations.', longDesc: 'Trained and compared Softmax Regression (84.68%), 1-layer and 2-layer MLPs (87.84%), and a CNN reaching 89.20% test accuracy with fewer parameters than MLP B. Includes learning rate, batch size, dropout studies, and confusion matrices.' },
      { title: 'SkinTone Colorimetry Lab', status: 'In Lab · Planned', blurb: 'Upcoming vision pipeline for lighting-invariant skin tone analysis (CIE Lab / ITA°) across diverse skin tones.', longDesc: 'Born from combining my cosmetics internships with M1 VMI image processing. The goal is to build an open, object-oriented Python pipeline for white-balance normalization, skin segmentation, and CIE Lab / ITA° colorimetry under real-world lighting.' },
      { title: 'K-Beauty INCI Vision', status: 'Concept · Planned', blurb: 'Planned OCR & NLP skincare assistant decoding cosmetic INCI ingredient lists for personalized routines.', longDesc: 'Connecting computer vision (packaging OCR) with cosmetics formulation knowledge to parse INCI ingredient lists, surface key actives (centella, niacinamide, retinoids), and compare K-Beauty and French skincare products cleanly.' },
      { title: 'Auto Credit Risk Dashboard', status: 'Shipped · 2025', blurb: 'Interactive Streamlit dashboard analyzing 102,443 real automotive credit applications for risk & commercial steering.', longDesc: 'Built an interactive Python/Streamlit analytics tool on 102,443 banking credit dossiers. Rigorous data cleaning, dynamic filters (loan type, score class, geography), KPIs (89% approval rate, 30.9% debt ratio), and portfolio risk reporting.' },
      { title: 'SQLite → MongoDB Migration', status: 'Shipped · 2025', blurb: 'Automated migration of ClassicModels relational DB into MongoDB with 10 rewritten aggregation pipelines.', longDesc: 'Redesigned the relational ClassicModels SQLite database into 3 document-oriented MongoDB collections (customers, orders, employees) using Python/pymongo, and translated 10 complex SQL queries into MongoDB aggregation pipelines.' },
      { title: 'German Credit EDA', status: 'Shipped · 2025', blurb: 'Exploratory statistical analysis & customer risk segmentation on the Statlog German Credit dataset.', longDesc: 'Comprehensive Python (Pandas, Matplotlib, Seaborn) exploratory study uncovering statistical drivers behind customer credit classification through distribution analysis, correlation matrices, and variable segmentation.' },
      { title: 'Pokémon 800+ Analytics', status: 'Shipped · 2025', blurb: 'In-depth statistical exploration of 800+ Pokémon combat characteristics, types, and generations in R.', longDesc: 'Statistical study built with R, dplyr, and ggplot2 exploring combat metrics (HP, Attack, Defense), elemental type distributions, and legendary vs non-legendary comparisons across generations.' },
    ],
  },
  fr: {
    navCanvas: 'Canvas',
    navWork: 'Projets',
    navAbout: 'Parcours',
    navContact: 'Contact',
    heroLeft: 'Vision & IA',
    heroRight: 'Cosmétique',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> Étudiant en Master Vision et Machine Intelligente à Paris. Orienté POO (C++, Python), IA et vision par ordinateur appliquées à la cosmétique. Objectif stage en Corée du Sud en 2028.',
    clickShift: 'cliquer pour changer',
    workLabel: 'PROJETS & ARCHIVES · 08',
    workHeading: 'Projets &amp; <em>Labo Cosmétique</em>',
    filterAll: 'Tous (8)',
    filterAi: 'IA & POO (2)',
    filterBeauty: 'Labo Beauté (2)',
    filterData: 'Data Science (4)',
    openCanvas: 'Ouvrir le Canvas 2D ↗',
    openNotes: 'Voir la fiche ↗',
    collectionsLabel: 'Collections · cliquer sur un dossier',
    benchLabel: 'Données réelles',
    pondHint: 'Survoler ou cliquer pour créer des ondes',
    tabModels: 'Modèles',
    tabDropout: 'Dropout',
    tabLr: 'Learning rate',
    tabBatch: 'Batch size',
    statBestLabel: 'Meilleure précision',
    statBestDelta: '+4,52 pts vs Softmax',
    statParamsLabel: 'Paramètres CNN',
    statParamsDelta: '10 112 de moins que MLP B',
    statDatasetLabel: 'Jeu de test',
    chartTitles: { models: 'Précision test par architecture', dropout: 'Précision test par taux de dropout', lr: 'Précision test par learning rate', batch: 'Précision test par taille de batch' },
    folders: [
      { key: 'ai', title: 'IA, Vision & POO', count: '2 projets · C++ & Deep Learning' },
      { key: 'beauty', title: 'Labo Cosmétique', count: '2 concepts · Vision Beauté' },
      { key: 'data', title: 'Archives Data Science', count: '4 projets · Python, R, SQL, NoSQL' },
    ],
    bgLabel: 'PARCOURS',
    aboutTitle: 'Architecture logicielle &amp; <em>beauty tech.</em>',
    aboutIntro:
      'Après un BUT Sciences des Données et deux stages dans la cosmétique française, j’ai intégré le Master 1 Vision et Machine Intelligente (VMI) à l’Université Paris Cité. Je m’intéresse à la programmation orientée objet, au code propre et aux outils de vision par ordinateur adaptés à la peau et à la formulation cosmétique.',
    expFleurance:
      'Stage Data & Power BI · Cosmétiques bio. Migration du reporting commercial d’Excel vers Power BI (ERP Sage X3), fiabilisation du modèle en étoile et création de KPIs DAX.',
    expRocher:
      'Stage Market Intelligence · Cosmétique. Analyse des données du marché cosmétique et veilles concurrentielles sur les tendances beauté pour les équipes marketing.',
    expVmi:
      'Vision par ordinateur, reconnaissance des formes, traitement du signal et des images, POO en C++ & Python. Préparation d’une mobilité M2 et d’un stage 2028 en Corée du Sud.',
    stackLabel: 'STACK',
    elsewhereLabel: 'LIENS',
    resumeLink: 'CV (PDF) ↗',
    footerLeft: 'Bilal Khafifi Azzaoui · Paris',
    footerRight: 'Recherche un stage 2028 en Corée du Sud',
    dragHint: 'GLISSER POUR EXPLORER · CLIQUER SUR UN PROJET',
    openLink: 'Ouvrir le projet ↗',
    labNote: 'En préparation — projet que je prévois de développer moi-même.',
    copied: 'Copié :',
    projects: [
      { title: 'Pattern Recognition Engine', status: 'Publié · 2026', blurb: 'Moteur de reconnaissance des formes en C++ modulaire (k-NN, K-Means, vote) codé de zéro en M1 VMI.', longDesc: 'Développé en Master 1 VMI à Université Paris Cité. Architecture C++ orientée objet séparant chargement des données, métriques de distance, classifieurs k-NN / K-Means, vote majoritaire et tests.' },
      { title: 'Fashion-MNIST CNN', status: 'Publié · 2026', blurb: 'Benchmark de modèles Softmax, MLP et CNN sur 70 000 images avec étude d’hyperparamètres.', longDesc: 'Comparaison entre régression Softmax (84,68%), MLP (87,84%) et CNN (89,20% sur le jeu de test avec moins de paramètres que le MLP B). Matrices de confusion et ablations incluses.' },
      { title: 'SkinTone Colorimetry Lab', status: 'En Labo · Prévu', blurb: 'Futur pipeline de vision pour analyser les carnations (CIE Lab / ITA°) malgré les variations d’éclairage.', longDesc: 'Né de la rencontre entre mes stages cosmétiques et mes cours de traitement d’image en M1 VMI. Objectif : un pipeline Python orienté objet propre pour la balance des blancs, la segmentation de peau et la colorimétrie CIE Lab / ITA°.' },
      { title: 'K-Beauty INCI Vision', status: 'Concept · Prévu', blurb: 'Assistant skincare combinant OCR et NLP pour décoder les listes d’ingrédients INCI.', longDesc: 'Relier vision par ordinateur (OCR sur packaging) et connaissance cosmétique pour analyser les listes INCI, repérer les actifs clés (centella, niacinamide, rétinoïdes) et comparer des soins K-Beauty et français.' },
      { title: 'Risque Crédits Auto', status: 'Publié · 2025', blurb: 'Dashboard interactif Streamlit sur 102 443 demandes de crédit auto pour le pilotage commercial et risque.', longDesc: 'Application Python/Streamlit analysant 102 443 dossiers bancaires réels. Nettoyage de données, filtres dynamiques, KPIs (taux d’octroi 89%, endettement 30,9%) et visualisations géographiques et mensuelles.' },
      { title: 'Migration SQLite → MongoDB', status: 'Publié · 2025', blurb: 'Migration automatisée de ClassicModels vers MongoDB avec 10 pipelines d’agrégation réécrits.', longDesc: 'Refonte de la base relationnelle SQLite en 3 collections orientées documents (customers, orders, employees) avec Python/pymongo, et réécriture de 10 requêtes SQL complexes en aggregation pipelines.' },
      { title: 'German Credit Data EDA', status: 'Publié · 2025', blurb: 'Analyse exploratoire statistique et segmentation clients sur le dataset Statlog German Credit.', longDesc: 'Étude Python (Pandas, Matplotlib, Seaborn) identifiant les facteurs statistiques qui influencent la classification du risque client via distributions, corrélations et segmentations.' },
      { title: 'Analyse 800+ Pokémon', status: 'Publié · 2025', blurb: 'Exploration statistique complète de 800+ Pokémon (types, stats de combat, légendaires) sous R.', longDesc: 'Analyse réalisée avec R, dplyr et ggplot2 étudiant les relations entre caractéristiques de combat (HP, attaque, défense), les types et la comparaison légendaires vs non-légendaires.' },
    ],
  },
  ko: {
    navCanvas: '캔버스',
    navWork: '프로젝트',
    navAbout: '소개',
    navContact: '연락처',
    heroLeft: '비전 & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> 파리 시테 대학교 비전 및 지능형 머신(VMI) 석사 과정. 객체지향 프로그래밍(C++, Python), AI 및 컴퓨터 비전을 화장품·뷰티테크에 접목하고 있으며 2028년 한국 인턴십을 준비 중입니다.',
    clickShift: '클릭하여 질감 변경',
    workLabel: '프로젝트 & 아카이브 · 08',
    workHeading: '프로젝트 &amp; <em>뷰티테크 랩</em>',
    filterAll: '전체 (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: '뷰티 랩 (2)',
    filterData: '데이터 사이언스 (4)',
    openCanvas: '2D 캔버스 열기 ↗',
    openNotes: '자세히 보기 ↗',
    collectionsLabel: '컬렉션 · 폴더를 클릭해 탐색하세요',
    benchLabel: '실제 데이터',
    pondHint: '마우스를 움직이거나 클릭해 물결 만들기',
    tabModels: '모델',
    tabDropout: 'Dropout',
    tabLr: '학습률',
    tabBatch: '배치 크기',
    statBestLabel: '최고 정확도',
    statBestDelta: 'Softmax 대비 +4.52%p',
    statParamsLabel: 'CNN 파라미터',
    statParamsDelta: 'MLP B보다 10,112 적음',
    statDatasetLabel: '테스트셋',
    chartTitles: { models: '모델별 테스트 정확도', dropout: 'Dropout 비율별 정확도', lr: '학습률별 정확도', batch: '배치 크기별 정확도' },
    folders: [
      { key: 'ai', title: 'AI, 비전 & OOP', count: '2개 프로젝트 · C++ & 딥러닝' },
      { key: 'beauty', title: '코스메틱 랩', count: '2개 콘셉트 · 뷰티테크 CV' },
      { key: 'data', title: '데이터 아카이브', count: '4개 프로젝트 · Python, R, SQL, NoSQL' },
    ],
    bgLabel: '경력 및 학력',
    aboutTitle: '소프트웨어와 <em>뷰티테크</em>의 만남.',
    aboutIntro:
      '데이터 사이언스 학사와 프랑스 화장품 기업(Groupe Rocher, Fleurance Nature)에서의 두 차례 인턴십을 거쳐 파리 시테 대학교 VMI 석사 과정에 진학했습니다. 깔끔한 객체지향 설계와 실제 피부·화장품의 섬세함을 존중하는 컴퓨터 비전 기술을 탐구합니다.',
    expFleurance: '데이터 & Power BI 인턴 · 유기농 화장품. Sage X3 ERP 기반 상업 리포팅을 Excel에서 Power BI로 전환하고 스타 스키마 검증 및 DAX KPI 구축.',
    expRocher: '마켓 인텔리전스 인턴 · 글로벌 코스메틱. 화장품 시장 데이터 분석 및 글로벌 뷰티 트렌드 리포트 작성.',
    expVmi: '컴퓨터 비전, 패턴 인식, 신호 및 영상 처리, C++ / Python 객체지향 프로그래밍. 2028년 한국 교환 및 인턴십 준비 중.',
    stackLabel: '기술 스택',
    elsewhereLabel: '링크',
    resumeLink: '이력서 (PDF) ↗',
    footerLeft: 'Bilal Khafifi Azzaoui · 파리',
    footerRight: '2028년 대한민국 인턴십 희망',
    dragHint: '드래그하여 탐색 · 클릭하여 상세 보기',
    openLink: '프로젝트 열기 ↗',
    labNote: '직접 구현을 준비 중인 로드맵 프로젝트입니다.',
    copied: '복사됨:',
    projects: [
      { title: 'Pattern Recognition Engine', status: '완료 · 2026', blurb: 'M1 VMI 과정에서 C++로 직접 구현한 모듈형 k-NN, K-Means, 투표 분류기 엔진.', longDesc: '파리 시테 대학교 M1 VMI 프로젝트. 데이터 로더, 거리 지표, k-NN / K-Means 분류기 및 자동 테스트를 깔끔한 C++ 객체지향 구조로 설계했습니다.' },
      { title: 'Fashion-MNIST CNN', status: '완료 · 2026', blurb: '70,000장 의류 이미지 대상 Softmax, MLP, CNN 성능 비교 및 하이퍼파라미터 실험.', longDesc: 'Softmax(84.68%), MLP(87.84%), CNN(89.20%) 모델을 TensorFlow/Keras로 비교 분석했습니다.' },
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
    navAbout: '経歴',
    navContact: '連絡先',
    heroLeft: 'Vision & AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> パリ・シテ大学にてビジョン＆知能機械（VMI）修士課程に在籍。C++・Pythonによるオブジェクト指向開発、AI・コンピュータビジョンと化粧品・ビューティーテックの融合を探求しています。2028年韓国インターン志望。',
    clickShift: 'クリックで質感切替',
    workLabel: '制作物 & アーカイブ · 08',
    workHeading: 'プロジェクト &amp; <em>ビューティーラボ</em>',
    filterAll: 'すべて (8)',
    filterAi: 'AI & OOP (2)',
    filterBeauty: 'ビューティーラボ (2)',
    filterData: 'データサイエンス (4)',
    openCanvas: '2Dキャンバスを開く ↗',
    openNotes: '詳細を見る ↗',
    collectionsLabel: 'コレクション · フォルダをクリックして閲覧',
    benchLabel: '実測データ',
    pondHint: 'カーソルやクリックで波紋をつくる',
    tabModels: 'モデル',
    tabDropout: 'Dropout',
    tabLr: '学習率',
    tabBatch: 'バッチサイズ',
    statBestLabel: '最高精度',
    statBestDelta: 'Softmax比 +4.52pt',
    statParamsLabel: 'CNNパラメータ',
    statParamsDelta: 'MLP Bより10,112少ない',
    statDatasetLabel: 'テスト画像',
    chartTitles: { models: 'モデル別テスト精度', dropout: 'Dropout率別テスト精度', lr: '学習率別テスト精度', batch: 'バッチサイズ別テスト精度' },
    folders: [
      { key: 'ai', title: 'AI・ビジョン & OOP', count: '2件 · C++ & Deep Learning' },
      { key: 'beauty', title: 'コスメティック・ラボ', count: '2件 · Beauty Tech CV' },
      { key: 'data', title: 'データサイエンス', count: '4件 · Python, R, SQL, NoSQL' },
    ],
    bgLabel: '経歴',
    aboutTitle: 'ソフトウェアと<em>ビューティーテック</em>の融合。',
    aboutIntro:
      'データサイエンス学士およびフランスの化粧品企業2社（Groupe Rocher、Fleurance Nature）でのインターンを経て、パリ・シテ大学M1 VMI課程へ進学。美しいオブジェクト指向設計と、多様な肌や化粧品処方に寄り添う画像認識技術を目指しています。',
    expFleurance: 'データ & Power BI インターン · オーガニック化粧品。Sage X3 ERP連携の営業レポートをExcelからPower BIへ移行、データ検証およびDAX KPIを構築。',
    expRocher: 'マーケット・インテリジェンス インターン · 化粧品。化粧品市場データ分析およびビューティートレンド調査を担当。',
    expVmi: 'コンピュータビジョン、パターン認識、画像処理、C++ / PythonによるOOP設計。2028年の韓国インターンシップに向けて準備中。',
    stackLabel: '技術スタック',
    elsewhereLabel: 'リンク',
    resumeLink: '履歴書 (PDF) ↗',
    footerLeft: 'Bilal Khafifi Azzaoui · パリ',
    footerRight: '2028年 韓国インターンシップ志望',
    dragHint: 'ドラッグで探索 · クリックで詳細',
    openLink: 'プロジェクトを開く ↗',
    labNote: '現在設計中 — これから実装予定のプロジェクトです。',
    copied: 'コピーしました:',
    projects: [
      { title: 'Pattern Recognition Engine', status: '公開済 · 2026', blurb: 'M1 VMI課題としてC++でスクラッチ実装したモジュール型k-NN / K-Meansパターン認識エンジン。', longDesc: 'データ読込、距離計算、k-NN・K-Means・多数決分類器、テスト群をクリーンなC++オブジェクト指向設計で実装。' },
      { title: 'Fashion-MNIST CNN', status: '公開済 · 2026', blurb: '7万枚の画像を用いたSoftmax・MLP・CNNモデルの比較およびハイパーパラメータ検証。', longDesc: 'TensorFlow/KerasでSoftmax(84.68%)、MLP(87.84%)、CNN(89.20%)を比較検証しました。' },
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
    navAbout: '背景',
    navContact: '联系',
    heroLeft: '视觉与AI',
    heroRight: 'Cosmetics',
    heroStatement:
      '<strong>Bilal Khafifi Azzaoui.</strong> 巴黎西岱大学视觉与智能机器（VMI）硕士在读。专注于面向对象编程（C++、Python）、人工智能与计算机视觉在美妆科技中的应用，计划 2028 年赴韩国实习。',
    clickShift: '点击切换材质',
    workLabel: '精选项目与归档 · 08',
    workHeading: '项目与<em>美妆实验室</em>',
    filterAll: '全部 (8)',
    filterAi: 'AI 与 OOP (2)',
    filterBeauty: '美妆实验室 (2)',
    filterData: '数据科学 (4)',
    openCanvas: '打开 2D 画布 ↗',
    openNotes: '查看详情 ↗',
    collectionsLabel: '项目合集 · 点击文件夹浏览',
    benchLabel: '真实数据',
    pondHint: '移动或点击激起涟漪',
    tabModels: '模型',
    tabDropout: 'Dropout',
    tabLr: '学习率',
    tabBatch: '批大小',
    statBestLabel: '最高准确率',
    statBestDelta: '较 Softmax +4.52pt',
    statParamsLabel: 'CNN 参数',
    statParamsDelta: '比 MLP B 少 10,112',
    statDatasetLabel: '测试集',
    chartTitles: { models: '各模型架构测试准确率', dropout: '不同 Dropout 比率准确率', lr: '不同学习率测试准确率', batch: '不同批大小测试准确率' },
    folders: [
      { key: 'ai', title: 'AI、视觉与 OOP', count: '2 个项目 · C++ 与深度学习' },
      { key: 'beauty', title: '美妆科技实验室', count: '2 个概念 · Beauty Tech CV' },
      { key: 'data', title: '数据科学归档', count: '4 个项目 · Python, R, SQL, NoSQL' },
    ],
    bgLabel: '经历背景',
    aboutTitle: '软件工程与<em>美妆科技</em>的交汇。',
    aboutIntro:
      '在获得数据科学学士学位并在法国美妆企业（Groupe Rocher、Fleurance Nature）完成两段实习后，我进入巴黎西岱大学攻读视觉与智能机器（VMI）硕士。我注重清晰的面向对象架构，并探索能够真实理解肤质与配方的计算机视觉工具。',
    expFleurance: '数据与 Power BI 实习生 · 有机美妆。基于 Sage X3 ERP 将商业报表从 Excel 迁移至 Power BI，校验星型模型并构建 DAX 指标。',
    expRocher: '市场情报实习生 · 全球美妆集团。分析美妆市场数据，为营销团队撰写竞争情报与趋势洞察。',
    expVmi: '计算机视觉、模式识别、信号与图像处理、C++ / Python 面向对象开发。正在筹备硕士交流与 2028 年韩国实习。',
    stackLabel: '技术栈',
    elsewhereLabel: '其他链接',
    resumeLink: '简历 (PDF) ↗',
    footerLeft: 'Bilal Khafifi Azzaoui · 巴黎',
    footerRight: '寻找 2028 年韩国实习机会',
    dragHint: '拖拽探索 · 点击查看项目',
    openLink: '打开项目 ↗',
    labNote: '规划中 — 即将亲自开发实现的路线图项目。',
    copied: '已复制:',
    projects: [
      { title: 'Pattern Recognition Engine', status: '已完成 · 2026', blurb: '硕士课程中从零构建的模块化 C++ 模式识别引擎（k-NN、K-Means、投票分类器）。', longDesc: '采用清晰的 C++ 面向对象架构，分离数据加载、距离度量、k-NN / K-Means 分类模型、多数投票及自动化测试。' },
      { title: 'Fashion-MNIST CNN', status: '已完成 · 2026', blurb: '基于 70,000 张服装图像的 Softmax、MLP 与 CNN 深度学习对比及超参数实验。', longDesc: '使用 TensorFlow/Keras 对比 Softmax (84.68%)、MLP (87.84%) 与 CNN (89.20% 准确率且参数更少)。' },
      { title: 'SkinTone Colorimetry Lab', status: '实验室 · 规划中', blurb: '面向多元肤色与复杂光照的 CIE Lab / ITA° 肤色色彩分析视觉管线。', longDesc: '结合美妆实习经验与图像处理课程，打造面向对象 Python 管线，实现白平衡校正与客观色度分析。' },
      { title: 'K-Beauty INCI Vision', status: '概念 · 规划中', blurb: '结合 OCR 与 NLP 解析化妆品 INCI 成分表并匹配护肤方案的智能助手。', longDesc: '通过包装 OCR 识别成分表，提取核心活性成分并对比韩妆与法系护肤配方。' },
      { title: '汽车信贷风险仪表盘', status: '已完成 · 2025', blurb: '分析 102,443 条真实汽车贷款申请的交互式 Streamlit 风险看板。', longDesc: '使用 Python/Streamlit 实现数据清洗、动态筛选与核心指标（89% 审批率、30.9% 负债率）可视化。' },
      { title: 'SQLite → MongoDB 迁移', status: '已完成 · 2025', blurb: '将 ClassicModels 关系型数据库自动迁移至 MongoDB 并重写 10 条聚合管道。', longDesc: '重构为 3 个文档集合（customers、orders、employees），使用 pymongo 重写复杂 SQL 查询。' },
      { title: 'German Credit 探索分析', status: '已完成 · 2025', blurb: '基于 Statlog 德国信贷数据集的统计探索与客户风险分群。', longDesc: '使用 Python (Pandas、Matplotlib、Seaborn) 分析影响信用分类的统计特征与相关性矩阵。' },
      { title: '800+ 宝可梦统计研究', status: '已完成 · 2025', blurb: '使用 R 与 ggplot2 深入探索 800+ 宝可梦属性、战力分布与世代趋势。', longDesc: '基于 R、dplyr、ggplot2 对比不同属性与传说宝可梦的统计特征分布。' },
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
    swatches: ['#2D3F2D', '#7F7B6E', '#BCB8B0'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#1D261D"/><g stroke="#EDEAE3" stroke-opacity="0.16" stroke-width="1"><line x1="95" y1="120" x2="210" y2="195"/><line x1="210" y1="195" x2="325" y2="140"/><line x1="210" y1="195" x2="170" y2="320"/><line x1="210" y1="195" x2="310" y2="290"/><line x1="95" y1="120" x2="170" y2="320"/><line x1="325" y1="140" x2="310" y2="290"/><circle cx="210" cy="195" r="88" fill="none" stroke-dasharray="3 5"/><circle cx="210" cy="195" r="145" fill="none" stroke-opacity="0.08"/></g><rect x="202" y="187" width="16" height="16" fill="#A9302B"/><rect x="90" y="115" width="10" height="10" fill="#EDEAE3"/><rect x="320" y="135" width="10" height="10" fill="#EDEAE3"/><rect x="165" y="315" width="10" height="10" fill="#B16153"/><rect x="305" y="285" width="10" height="10" fill="#EDEAE3"/><text x="28" y="408" fill="#EDEAE3" fill-opacity="0.5" font-family="IBM Plex Mono, monospace" font-size="11">k-NN / K-MEANS · C++</text></svg>`,
  },
  {
    id: 1,
    num: '02',
    group: 'ai',
    category: 'Deep Learning',
    isLab: false,
    shortTag: '89.2%',
    details: ['RESULT: 89.20% Test Accuracy (CNN, 225k params)', 'STACK: Python, TensorFlow / Keras, Matplotlib, Seaborn'],
    url: 'https://github.com/bilalkhajob-ai/fashion-mnist-cnn-benchmark',
    swatches: ['#A9302B', '#B16153', '#BCB8B0'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#EAE5DD"/><g transform="translate(70, 75)"><rect x="0" y="0" width="280" height="260" rx="22" fill="#F7F4EE" stroke="#2D3F2D" stroke-opacity="0.10"/><circle cx="140" cy="130" r="82" fill="url(#cnnGlow)"/><g stroke="#2D3F2D" stroke-opacity="0.14" stroke-width="1"><line x1="0" y1="65" x2="280" y2="65"/><line x1="0" y1="130" x2="280" y2="130"/><line x1="0" y1="195" x2="280" y2="195"/><line x1="70" y1="0" x2="70" y2="260"/><line x1="140" y1="0" x2="140" y2="260"/><line x1="210" y1="0" x2="210" y2="260"/></g><rect x="70" y="65" width="70" height="65" fill="#A9302B" fill-opacity="0.18" stroke="#A9302B" stroke-width="1.4"/></g><defs><radialGradient id="cnnGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#B16153" stop-opacity="0.52"/><stop offset="100%" stop-color="#B16153" stop-opacity="0"/></radialGradient></defs><text x="28" y="408" fill="#2D3F2D" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">CONV2D · 89.20% TEST</text></svg>`,
  },
  {
    id: 2,
    num: '03',
    group: 'beauty',
    category: 'CV × Cosmetics',
    isLab: true,
    shortTag: 'IN LAB',
    details: ['STATUS: In design (2026–2027)', 'FOCUS: CIE Lab color space, ITA° angle, OpenCV, OOP Python'],
    url: null,
    swatches: ['#EBD5C1', '#C89878', '#7D513C'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="skinOrb" cx="42%" cy="38%" r="55%"><stop offset="0%" stop-color="#F6E6D8"/><stop offset="55%" stop-color="#D2A284"/><stop offset="100%" stop-color="#7B4E3A"/></radialGradient></defs><rect width="420" height="440" fill="#F0E8DF"/><circle cx="210" cy="200" r="108" fill="url(#skinOrb)"/><circle cx="210" cy="200" r="134" fill="none" stroke="#121211" stroke-opacity="0.14" stroke-width="1"/><line x1="76" y1="200" x2="344" y2="200" stroke="#121211" stroke-opacity="0.12"/><line x1="210" y1="66" x2="210" y2="334" stroke="#121211" stroke-opacity="0.12"/><text x="28" y="408" fill="#121211" fill-opacity="0.5" font-family="IBM Plex Mono, monospace" font-size="11">CIE LAB · ITA° · SKIN ANALYSIS</text></svg>`,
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
    swatches: ['#2D3F2D', '#7F7B6E', '#BCB8B0'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#E1E6E0"/><rect x="96" y="72" width="228" height="278" rx="114" fill="#F5F3EE" stroke="#2D3F2D" stroke-opacity="0.16"/><line x1="140" y1="168" x2="280" y2="168" stroke="#2D3F2D" stroke-opacity="0.28"/><line x1="156" y1="194" x2="264" y2="194" stroke="#2D3F2D" stroke-opacity="0.18"/><line x1="170" y1="220" x2="250" y2="220" stroke="#2D3F2D" stroke-opacity="0.18"/><rect x="194" y="256" width="32" height="32" fill="#A9302B" fill-opacity="0.82"/><text x="28" y="408" fill="#2D3F2D" fill-opacity="0.58" font-family="IBM Plex Mono, monospace" font-size="11">INCI · OCR · K-BEAUTY</text></svg>`,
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
    swatches: ['#2D3F2D', '#A9302B', '#BCB8B0'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#E6E3DC"/><g transform="translate(64, 96)"><rect x="0" y="128" width="44" height="112" rx="10" fill="#7F7B6E" fill-opacity="0.35"/><rect x="62" y="84" width="44" height="156" rx="10" fill="#7F7B6E" fill-opacity="0.6"/><rect x="124" y="40" width="44" height="200" rx="10" fill="#2D3F2D"/><rect x="186" y="72" width="44" height="168" rx="10" fill="#A9302B"/><rect x="248" y="106" width="44" height="134" rx="10" fill="#B16153" fill-opacity="0.65"/></g><text x="28" y="408" fill="#2D3F2D" fill-opacity="0.56" font-family="IBM Plex Mono, monospace" font-size="11">102,443 DOSSIERS · STREAMLIT</text></svg>`,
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
    swatches: ['#2F4F4F', '#84A59D', '#EDF2F0'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#E4ECEA"/><rect x="62" y="148" width="110" height="110" rx="18" fill="#FFFFFF" stroke="#121211" stroke-opacity="0.14"/><circle cx="304" cy="203" r="58" fill="#2F4F4F" fill-opacity="0.88"/><line x1="176" y1="203" x2="242" y2="203" stroke="#121211" stroke-width="1.4" stroke-dasharray="4 4"/><text x="28" y="408" fill="#121211" fill-opacity="0.5" font-family="IBM Plex Mono, monospace" font-size="11">SQLITE → MONGODB PIPELINES</text></svg>`,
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
    swatches: ['#4A4E69', '#9A8C98', '#F2E9E4'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#ECE7EC"/><g fill="none" stroke="#4A4E69" stroke-width="1.5"><path d="M56 300 Q 130 290, 175 180 T 290 120 T 365 250"/><path d="M56 315 Q 150 260, 210 210 T 365 160" stroke="#B83A28" stroke-opacity="0.65"/></g><text x="28" y="408" fill="#121211" fill-opacity="0.5" font-family="IBM Plex Mono, monospace" font-size="11">STATLOG CREDIT · PANDAS EDA</text></svg>`,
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
    swatches: ['#C85A32', '#E2C290', '#F5EFE6'],
    art: `<svg viewBox="0 0 420 440" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="440" fill="#F2ECE2"/><circle cx="210" cy="200" r="96" fill="none" stroke="#121211" stroke-opacity="0.16" stroke-width="1.2"/><circle cx="210" cy="200" r="56" fill="none" stroke="#C85A32" stroke-opacity="0.45" stroke-width="1.2"/><circle cx="210" cy="200" r="18" fill="#C85A32" fill-opacity="0.85"/><line x1="114" y1="200" x2="306" y2="200" stroke="#121211" stroke-opacity="0.18"/><text x="28" y="408" fill="#121211" fill-opacity="0.5" font-family="IBM Plex Mono, monospace" font-size="11">R · GGPLOT2 · 800+ DATASET</text></svg>`,
  },
];

function getAllProjects() {
  const tr = I18N[currentLang].projects;
  return PROJECT_BASE.map((base, i) => ({ ...base, ...tr[i] }));
}

/* =========================================================
   4. 3D Fanned Coverflow Stage + Filter + iOS Folders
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
const foldersGrid = document.getElementById('folders-grid');
const spatialWorld = document.getElementById('spatial-world');

function getFilteredProjects() {
  const all = getAllProjects();
  return activeFilter === 'all' ? all : all.filter((p) => p.group === activeFilter);
}

/* Mount DOM nodes ONCE per filter/language so CSS 3D transitions glide smoothly! */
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
        sheen.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.32), transparent 58%)`;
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
    if (diff === 0) {
      card.classList.add('is-center');
      card.dataset.cursor = 'OPEN';
    } else if (diff === 1) {
      card.classList.add('is-next');
      card.dataset.cursor = 'NEXT';
    } else if (diff === len - 1) {
      card.classList.add('is-prev');
      card.dataset.cursor = 'PREV';
    } else if (diff > len / 2) {
      card.classList.add('is-far-prev');
      card.dataset.cursor = '';
    } else {
      card.classList.add('is-far-next');
      card.dataset.cursor = '';
    }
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
      duration: 320,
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

// Touch swipe support on mobile coverflow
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

// Keyboard arrow navigation when no modal is open
window.addEventListener('keydown', (e) => {
  if (
    sheetBackdrop?.classList.contains('is-open') ||
    folderBackdrop?.classList.contains('is-open') ||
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

// Category filter tabs
document.querySelectorAll('.filter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    activeFilter = tab.dataset.filter;
    currentIdx = 0;
    mountCoverflow();
  });
});

/* ByMayo-Inspired Interactive Folders */
function renderFolders() {
  const all = getAllProjects();
  const folderDefs = I18N[currentLang].folders;

  foldersGrid.innerHTML = folderDefs
    .map((f) => {
      const items = all.filter((p) => p.group === f.key).slice(0, 4);
      const minis = items.map((item) => `<div class="folder-mini">${item.art}</div>`).join('');
      return `
      <button type="button" class="folder-tile" data-folder-key="${f.key}" data-cursor="OPEN">
        <div class="folder-icon">${minis}</div>
        <div class="folder-meta">
          <span class="folder-title">${f.title}</span>
          <span class="folder-count">${f.count}</span>
        </div>
      </button>`;
    })
    .join('');

  foldersGrid.querySelectorAll('.folder-tile').forEach((tile) => {
    tile.addEventListener('click', () => openFolderModal(tile.dataset.folderKey));
  });
}

/* Spatial 2D Canvas Cards (all 8 projects) */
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
    <button type="button" class="spatial-card" data-id="${p.id}" style="left:${SPATIAL_POS[i].x}px; top:${SPATIAL_POS[i].y}px;" data-cursor="OPEN">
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

/* Language Switcher */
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

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lang === currentLang);
  });

  mountCoverflow();
  renderFolders();
  renderSpatialWorld();
  if (echartInstance) renderBenchmarkChart(activeChartKey);
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

/* Dark / Light Theme Switcher */
const themeBtn = document.getElementById('theme-toggle');
let wireMeshMaterialRef = null;
let echartInstance = null;
let activeChartKey = 'models';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('bilal-theme', theme); } catch {}
  if (wireMeshMaterialRef) {
    wireMeshMaterialRef.color.setHex(theme === 'dark' ? 0xedeae3 : 0x2d3f2d);
  }
  if (echartInstance) renderBenchmarkChart(activeChartKey);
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
renderFolders();
renderSpatialWorld();

/* =========================================================
   5. Folder Modal + Project Detail Sheet
   ========================================================= */
const folderBackdrop = document.getElementById('folder-backdrop');
const folderClose = document.getElementById('folder-close');
const folderModalTitle = document.getElementById('folder-modal-title');
const folderModalSub = document.getElementById('folder-modal-sub');
const folderList = document.getElementById('folder-list');

let lenis = null;

function openFolderModal(key) {
  const fDef = I18N[currentLang].folders.find((f) => f.key === key);
  const items = getAllProjects().filter((p) => p.group === key);
  folderModalSub.textContent = fDef.count;
  folderModalTitle.textContent = fDef.title;

  folderList.innerHTML = items
    .map(
      (p) => `
    <button type="button" class="folder-row" data-id="${p.id}" data-cursor="OPEN">
      <div class="folder-row__thumb">${p.art}</div>
      <div class="folder-row__info">
        <strong>${p.title}</strong>
        <span>${p.category} · ${p.status}</span>
      </div>
      <span class="pi-tag ${p.isLab ? 'pi-tag--lab' : ''}">${p.shortTag} →</span>
    </button>`
    )
    .join('');

  folderList.querySelectorAll('.folder-row').forEach((row) => {
    row.addEventListener('click', () => {
      closeFolderModal();
      openSheet(getAllProjects()[Number(row.dataset.id)]);
    });
  });

  folderBackdrop.classList.add('is-open');
  folderBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  lenis?.stop();
}

function closeFolderModal() {
  folderBackdrop.classList.remove('is-open');
  folderBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lenis?.start();
}

folderClose?.addEventListener('click', closeFolderModal);
folderBackdrop?.addEventListener('click', (e) => {
  if (e.target === folderBackdrop) closeFolderModal();
});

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
  lenis?.stop();
}

function closeSheet() {
  sheetBackdrop.classList.remove('is-open');
  sheetBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lenis?.start();
}

sheetClose?.addEventListener('click', closeSheet);
sheetBackdrop?.addEventListener('click', (e) => {
  if (e.target === sheetBackdrop) closeSheet();
});

/* =========================================================
   6. Draggable 2D Spatial Canvas
   ========================================================= */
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
  lenis?.stop();
}

function closeSpatial() {
  if (document.activeElement instanceof HTMLElement && spatialOverlay.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  spatialOverlay.classList.remove('is-open');
  spatialOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lenis?.start();
}

openCanvasBtns.forEach((b) => b?.addEventListener('click', openSpatial));
closeCanvasBtn?.addEventListener('click', closeSpatial);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (sheetBackdrop.classList.contains('is-open')) closeSheet();
    else if (folderBackdrop.classList.contains('is-open')) closeFolderModal();
    else if (spatialOverlay.classList.contains('is-open')) closeSpatial();
  }
});

/* =========================================================
   7. Copy Email Toast + Custom Cursor + Scroll Progress
   ========================================================= */
const copyEmail = document.getElementById('copy-email');
const toast = document.getElementById('toast');
let toastTimer;

copyEmail?.addEventListener('click', async () => {
  const email = copyEmail.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    toast.textContent = `${I18N[currentLang].copied} ${email}`;
  } catch {
    toast.textContent = email;
  }
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2000);
});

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
    dot.style.opacity = '1';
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

    if (window.innerWidth > 820 && window.scrollY < window.innerHeight) {
      const shift = window.scrollY * 0.14;
      if (hlLeft) hlLeft.style.transform = `translate3d(${-shift}px, 0, 0)`;
      if (hlRight) hlRight.style.transform = `translate3d(${shift}px, 0, 0)`;
      scrollRotationBoost = window.scrollY * 0.0025;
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
  { threshold: 0.08 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* =========================================================
   8. Four Lightweight Studio-Lit 3D Sculptures (Zero Lag)
      A) Hero: Liquid Chrome TorusKnot
      B) Work: Sculptural Cosmetics Serum Bottle (LatheGeometry)
      C) About: Iridescent Crystal Prism + Vermilion Wireframe
      D) Elsewhere: Spinning Liquid Chrome Halo Ring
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
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;
  const ctx = makeStudioRenderer(canvas);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const geometry = new THREE.TorusKnotGeometry(0.95, 0.29, 180, 32, 2, 3);

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e2da,
    metalness: 1.0,
    roughness: 0.07,
    iridescence: 0.85,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [120, 420],
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const camelliaMat = new THREE.MeshPhysicalMaterial({
    color: 0xa9302b,
    metalness: 0.35,
    roughness: 0.1,
    iridescence: 0.9,
    iridescenceIOR: 1.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const meshMat = new THREE.MeshBasicMaterial({
    color: document.documentElement.getAttribute('data-theme') === 'dark' ? 0xedeae3 : 0x2d3f2d,
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  });
  wireMeshMaterialRef = meshMat;

  // 0: Chrome, 1: Live 3D ASCII, 2: Live 3D Pixel, 3: Camellia Lacquer, 4: Forest Mesh
  const finishes = [
    { mode: '3d', mat: chromeMat },
    { mode: 'ascii', mat: camelliaMat },
    { mode: 'pixel', mat: camelliaMat },
    { mode: '3d', mat: camelliaMat },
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
    const useFx = f.mode === 'ascii' || f.mode === 'pixel';
    canvas.classList.toggle('is-hidden-for-fx', useFx);
    fxCanvas?.classList.toggle('is-active', useFx);
    modeButtons.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.finish) === finishIdx));
  }

  canvas.addEventListener('click', () => setFinish(finishIdx + 1));
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setFinish(Number(btn.dataset.finish));
    });
  });

  // Fast offscreen sampler for live 3D ASCII & 3D Pixel rendering (zero lag!)
  const sampleCanvas = document.createElement('canvas');
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const ASCII_RAMP = ' .:-=+*#%@';
  const TSUBAKI_RGB = [
    [45, 63, 45],    // #2D3F2D
    [127, 123, 110], // #7F7B6E
    [177, 97, 83],   // #B16153
    [188, 184, 176], // #BCB8B0
    [169, 48, 43],   // #A9302B
  ];

  function render3DFx(mode) {
    if (!fxCanvas || !fxCtx) return;
    const isMobile = window.innerWidth <= 820;
    if (isMobile) return;
    const W = fxCanvas.width;
    const H = fxCanvas.height;
    const cols = mode === 'ascii' ? 132 : 76;
    const rows = Math.max(28, Math.round(cols * (H / W)));
    if (sampleCanvas.width !== cols || sampleCanvas.height !== rows) {
      sampleCanvas.width = cols;
      sampleCanvas.height = rows;
    }
    sampleCtx.clearRect(0, 0, cols, rows);
    sampleCtx.drawImage(renderer.domElement, 0, 0, cols, rows);
    const data = sampleCtx.getImageData(0, 0, cols, rows).data;

    fxCtx.clearRect(0, 0, W, H);
    const cw = W / cols;
    const ch = H / rows;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    if (mode === 'ascii') {
      fxCtx.font = `500 ${Math.max(8, Math.round(ch * 1.15))}px "IBM Plex Mono", monospace`;
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const a = data[i + 3];
          if (a < 28) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const chIdx = Math.min(ASCII_RAMP.length - 1, Math.max(1, Math.floor(lum * ASCII_RAMP.length)));
          if (lum > 0.62) fxCtx.fillStyle = isDark ? '#EDEAE3' : '#A9302B';
          else if (lum > 0.36) fxCtx.fillStyle = '#B16153';
          else fxCtx.fillStyle = isDark ? '#7F9F7F' : '#2D3F2D';
          fxCtx.fillText(ASCII_RAMP[chIdx], x * cw + cw / 2, y * ch + ch / 2);
        }
      }
    } else if (mode === 'pixel') {
      for (let y = 0; y < rows; y++) {
        const y0 = Math.round(y * ch);
        const y1 = Math.round((y + 1) * ch);
        const ph = Math.max(1, y1 - y0 - 1);
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          if (data[i + 3] < 36) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          let best = TSUBAKI_RGB[0], bestD = Infinity;
          for (const c of TSUBAKI_RGB) {
            const d = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2;
            if (d < bestD) { bestD = d; best = c; }
          }
          const x0 = Math.round(x * cw);
          const x1 = Math.round((x + 1) * cw);
          const pw = Math.max(1, x1 - x0 - 1);
          fxCtx.fillStyle = `rgb(${best[0]},${best[1]},${best[2]})`;
          fxCtx.fillRect(x0, y0, pw, ph);
        }
      }
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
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
    const isMobile = window.innerWidth <= 820;
    camera.position.z = isMobile ? 6.2 : 7.8;
    sculpture.scale.setScalar(isMobile ? 0.8 : 0.68);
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
    sculpture.rotation.z += (-mouseX * 0.45 - sculpture.rotation.z) * 0.04;
    renderer.render(scene, camera);

    const activeMode = finishes[finishIdx].mode;
    if (activeMode === 'ascii' || activeMode === 'pixel') {
      frameCount++;
      if (frameCount % 2 === 0) render3DFx(activeMode);
    }
  }
  animate();
}

function initSerumBottle() {
  const canvas = document.getElementById('serum-3d-canvas');
  if (!canvas || window.innerWidth <= 820) return;
  const ctx = makeStudioRenderer(canvas, 86, 98);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(34, 86 / 98, 0.1, 50);
  camera.position.set(0, 0.1, 4.6);

  // Sculptural Cosmetics Serum Bottle profile (LatheGeometry)
  const bodyPts = [
    new THREE.Vector2(0.0, -1.05),
    new THREE.Vector2(0.56, -1.05),
    new THREE.Vector2(0.64, -0.92),
    new THREE.Vector2(0.64, 0.15),
    new THREE.Vector2(0.45, 0.42),
    new THREE.Vector2(0.24, 0.52),
    new THREE.Vector2(0.24, 0.64),
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 40);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4e3dc,
    metalness: 0.12,
    roughness: 0.08,
    iridescence: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Chrome collar & dropper bulb
  const capGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.28, 32);
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xe8e6e2, metalness: 1.0, roughness: 0.08, clearcoat: 1.0 });
  const cap = new THREE.Mesh(capGeo, chromeMat);
  cap.position.y = 0.78;
  group.add(cap);

  const bulbGeo = new THREE.CapsuleGeometry(0.14, 0.24, 8, 20);
  const bulbMat = new THREE.MeshPhysicalMaterial({ color: 0xa9302b, metalness: 0.2, roughness: 0.25, clearcoat: 0.8 });
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.y = 1.06;
  group.add(bulb);

  group.rotation.z = 0.14;
  scene.add(group);

  let visible = false;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.05 }).observe(canvas);
  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    group.rotation.y += 0.012;
    renderer.render(scene, camera);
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
    new THREE.MeshPhysicalMaterial({ color: 0xf4e8e3, metalness: 0.85, roughness: 0.09, iridescence: 1.0, iridescenceIOR: 1.38, clearcoat: 1.0 })
  );
  scene.add(prism);

  const wire = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.18, 0),
    new THREE.MeshBasicMaterial({ color: 0xa9302b, wireframe: true, transparent: true, opacity: 0.28 })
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
  const ctx = makeStudioRenderer(canvas, 54, 54);
  if (!ctx) return;
  const { renderer, scene } = ctx;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 3.4;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.2, 20, 48),
    new THREE.MeshPhysicalMaterial({ color: 0xeae8e4, metalness: 1.0, roughness: 0.08, iridescence: 0.85, clearcoat: 1.0 })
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
initSerumBottle();
initMiniPrism();
initHaloRing();

/* =========================================================
   9. Apache ECharts + Lenis + Wind Chimes + ASCII Koi Pond
   ========================================================= */

const BENCH_DATA = {
  models: { labels: ['Softmax', 'MLP A (128)', 'MLP B (256+128)', 'CNN'], values: [84.68, 87.84, 87.74, 89.20], min: 80, max: 92, interval: 2, winner: 3 },
  dropout: { labels: ['0.0', '0.2', '0.3', '0.5'], values: [87.30, 88.76, 88.38, 88.09], min: 86, max: 90, interval: 1, winner: 1 },
  lr: { labels: ['0.1', '0.01', '0.001', '0.0001'], values: [71.97, 86.61, 87.87, 86.33], min: 68, max: 92, interval: 4, winner: 2 },
  batch: { labels: ['32', '64', '128', '256', '512'], values: [87.13, 87.51, 87.52, 88.17, 88.34], min: 86, max: 90, interval: 1, winner: 4 },
};

function renderBenchmarkChart(key) {
  const el = document.getElementById('benchmark-chart');
  if (!el || typeof window.echarts === 'undefined') return;
  if (!echartInstance) echartInstance = window.echarts.init(el);

  const ds = BENCH_DATA[key];
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const muted = isDark ? '#989488' : '#6C695F';
  const ink = isDark ? '#EDEAE3' : '#1B221B';
  const grid = isDark ? 'rgba(237,234,227,0.08)' : 'rgba(45,63,45,0.09)';
  const neutralBar = isDark ? '#3B443B' : '#BCB8B0';
  const accent = isDark ? '#C94A41' : '#A9302B';

  const tEl = document.getElementById('chart-title');
  const translatedTitle = I18N[currentLang]?.chartTitles?.[key];
  if (tEl && translatedTitle) tEl.textContent = translatedTitle;

  echartInstance.setOption({
    animationDuration: 420,
    animationEasing: 'cubicOut',
    grid: { top: 26, right: 12, bottom: 28, left: 42 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'none' },
      backgroundColor: isDark ? '#1A201A' : '#FAF8F4',
      borderColor: grid,
      textStyle: { color: ink, fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 },
      formatter: (p) => `${p[0].name}: <strong>${p[0].value.toFixed(2)}%</strong>`,
    },
    xAxis: {
      type: 'category',
      data: ds.labels,
      axisLine: { lineStyle: { color: grid } },
      axisTick: { show: false },
      axisLabel: { color: muted, fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      min: ds.min,
      max: ds.max,
      interval: ds.interval,
      splitLine: { lineStyle: { color: grid, type: 'dashed' } },
      axisLabel: { color: muted, fontFamily: 'IBM Plex Mono, monospace', fontSize: 10.5, formatter: '{value}%' },
    },
    series: [{
      type: 'bar',
      barMaxWidth: 48,
      data: ds.values.map((v, i) => ({
        value: v,
        itemStyle: { color: i === ds.winner ? accent : neutralBar, borderRadius: [6, 6, 0, 0] },
      })),
      label: { show: true, position: 'top', formatter: (p) => `${p.value.toFixed(2)}%`, color: ink, fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 },
    }],
  });
}

document.querySelectorAll('.bench-tab[data-chart]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.bench-tab[data-chart]').forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    activeChartKey = tab.dataset.chart;
    renderBenchmarkChart(activeChartKey);
  });
});

window.addEventListener('resize', () => { echartInstance?.resize(); }, { passive: true });

function initLenis() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = () => {
    if (typeof window.Lenis === 'undefined') {
      setTimeout(start, 80);
      return;
    }
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -60 });
        }
      });
    });
  };
  start();
}

function initChimeCurtain() {
  const curtain = document.getElementById('chime-curtain');
  const hero = document.getElementById('hero');
  if (!curtain || !hero || window.innerWidth <= 820) return;

  const specs = [
    { char: '視', len: 74 },
    { char: '빛', len: 108 },
    { char: '肌', len: 62 },
    { char: '美', len: 118 },
    { char: '結', len: 86 },
  ];

  const strands = specs.map((s) => {
    const el = document.createElement('div');
    el.className = 'chime-strand';
    const thread = document.createElement('span');
    thread.className = 'chime-thread';
    thread.style.height = `${s.len}px`;
    const glyph = document.createElement('span');
    glyph.className = 'chime-glyph';
    glyph.textContent = s.char;
    el.appendChild(thread);
    el.appendChild(glyph);
    curtain.appendChild(el);
    return { el, angle: 0, vel: 0, phase: Math.random() * Math.PI * 2, len: s.len };
  });

  let lastCursorX = null;
  let lastCursorY = null;
  hero.addEventListener('pointermove', (e) => {
    const dx = lastCursorX === null ? 0 : e.clientX - lastCursorX;
    lastCursorX = e.clientX;
    lastCursorY = e.clientY;
    strands.forEach((st) => {
      const r = st.el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      if (Math.abs(e.clientX - cx) < 42 && e.clientY < r.bottom + 80) {
        const push = dx === 0 ? 0.03 : Math.max(-0.08, Math.min(0.08, dx * 0.0045));
        st.vel += push;
        st.el.classList.add('is-swaying');
      }
    });
  }, { passive: true });

  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.05 }).observe(hero);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0;
  function step() {
    requestAnimationFrame(step);
    if (!visible) return;
    t += 0.018;
    strands.forEach((st) => {
      const breeze = reduced ? 0 : Math.sin(t + st.phase) * 0.035;
      const stiffness = 0.065;
      const damping = 0.92;
      st.vel += (breeze - st.angle) * stiffness;
      st.vel *= damping;
      st.angle += st.vel;
      const deg = (st.angle * 180) / Math.PI;
      st.el.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      if (Math.abs(st.vel) < 0.002 && Math.abs(st.angle) < 0.055) {
        st.el.classList.remove('is-swaying');
      }
    });
  }
  step();
}

function initAsciiPond() {
  const canvas = document.getElementById('ascii-pond-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let cols = 82;
  let rows = 18;
  let cw = 12;
  let ch = 12;
  let dpr = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(150, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const mobile = window.innerWidth <= 720;
    cols = mobile ? 46 : 82;
    rows = mobile ? 13 : 18;
    cw = canvas.width / cols;
    ch = canvas.height / rows;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const pads = [
    { x: 0.17, y: 0.34, rx: 4.1, ry: 2.3, hasFlower: true },
    { x: 0.78, y: 0.68, rx: 3.6, ry: 2.0, hasFlower: false },
    { x: 0.56, y: 0.24, rx: 2.9, ry: 1.7, hasFlower: false },
  ];

  const koi = [
    { t: 0.2, speed: 0.0085, ax: 0.34, ay: 0.27, cx: 0.48, cy: 0.54, px: 1.0, py: 2.0, body: '#A9302B', accent: '#F2EFE9', chars: ['@', '#', '=', '-', '.'] },
    { t: 2.4, speed: 0.0072, ax: 0.29, ay: 0.25, cx: 0.52, cy: 0.48, px: 1.0, py: 1.0, body: '#D4A148', accent: '#F2EFE9', chars: ['@', '#', '+', '-', '.'] },
    { t: 4.5, speed: 0.0092, ax: 0.38, ay: 0.24, cx: 0.50, cy: 0.56, px: 2.0, py: 1.0, body: '#B16153', accent: '#E8B8AF', chars: ['@', '#', '=', ':', '.'] },
  ];

  const ripples = [];
  function addRipple(clientX, clientY, strong = false) {
    const r = canvas.getBoundingClientRect();
    const gx = ((clientX - r.left) / r.width) * cols;
    const gy = ((clientY - r.top) / r.height) * rows;
    ripples.push({ x: gx, y: gy, r: 0.6, maxR: strong ? 15 : 8 });
    if (ripples.length > 8) ripples.shift();

    // Nudge nearby koi gently away
    koi.forEach((f) => {
      const fx = (f.cx + Math.cos(f.t * f.px) * f.ax) * cols;
      const fy = (f.cy + Math.sin(f.t * f.py) * f.ay) * rows;
      if (Math.hypot(fx - gx, fy - gy) < 12) {
        f.t += strong ? 0.16 : 0.05;
      }
    });
  }

  let lastMoveRipple = 0;
  canvas.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastMoveRipple > 170) {
      lastMoveRipple = now;
      addRipple(e.clientX, e.clientY, false);
    }
  }, { passive: true });
  canvas.addEventListener('click', (e) => addRipple(e.clientX, e.clientY, true));

  let visible = false;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.05 }).observe(canvas);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastDraw = 0;
  let frame = 0;

  function drawPond(now) {
    requestAnimationFrame(drawPond);
    if (!visible || now - lastDraw < 72) return; // ~14fps calm rhythm
    lastDraw = now;
    frame += reduced ? 0.2 : 1;

    // Advance koi & ripples
    koi.forEach((f) => { f.t += reduced ? 0.002 : f.speed * 2.1; });
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += 0.55;
      if (ripples[i].r > ripples[i].maxR) ripples.splice(i, 1);
    }

    ctx.fillStyle = '#0B1511';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const fontSize = Math.max(9, Math.round(Math.min(cw, ch) * 0.92));
    ctx.font = `500 ${fontSize}px "IBM Plex Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Grid buffer of { ch, col }
    const grid = new Array(rows * cols);

    // 1. Water caustics
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const w = Math.sin(x * 0.28 + frame * 0.14) + Math.cos(y * 0.55 - frame * 0.11);
        let chVal = '·';
        let col = '#1A382C';
        if (w > 1.15) { chVal = '~'; col = '#285442'; }
        else if (w > 0.35) { chVal = ':'; col = '#214536'; }
        else if (w < -1.1) { chVal = ' '; }
        grid[y * cols + x] = { ch: chVal, col };
      }
    }

    // 2. Ripples
    for (const rp of ripples) {
      const fade = 1 - rp.r / rp.maxR;
      const rc = fade > 0.55 ? '#DCEFE5' : fade > 0.28 ? '#6E9E89' : '#2E5947';
      const rch = fade > 0.55 ? '+' : fade > 0.28 ? '~' : ':';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const d = Math.hypot(x - rp.x, (y - rp.y) * 1.45);
          if (Math.abs(d - rp.r) < 0.72) {
            grid[y * cols + x] = { ch: rch, col: rc };
          }
        }
      }
    }

    // 3. Lily pads & floating camellia blossom
    pads.forEach((pd) => {
      const px = pd.x * cols;
      const py = pd.y * rows + Math.sin(frame * 0.08 + pd.x * 10) * 0.22;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const dx = (x - px) / pd.rx;
          const dy = (y - py) / pd.ry;
          const d = dx * dx + dy * dy;
          if (d <= 1.0 && !(dx > 0.2 && Math.abs(dy) < 0.22)) {
            grid[y * cols + x] = {
              ch: d > 0.72 ? '(' : d > 0.35 ? 'O' : 'o',
              col: d > 0.72 ? '#4A7C59' : '#2D5A3E',
            };
          }
        }
      }
      if (pd.hasFlower) {
        const fx = Math.round(px - 0.6);
        const fy = Math.round(py - 0.2);
        const blossom = [
          [0, -1, '*', '#E8B8AF'],
          [-1, 0, '*', '#A9302B'],
          [0, 0, '@', '#E8B8AF'],
          [1, 0, '*', '#A9302B'],
          [0, 1, '*', '#A9302B'],
        ];
        blossom.forEach(([ox, oy, c, col]) => {
          const gx = fx + ox, gy = fy + oy;
          if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
            grid[gy * cols + gx] = { ch: c, col };
          }
        });
      }
    });

    // 4. Swimming koi fish with travelling tail wave
    koi.forEach((f) => {
      const segs = 5;
      for (let s = segs - 1; s >= 0; s--) {
        const st = f.t - s * 0.075;
        const wiggle = Math.sin(frame * 0.45 - s * 1.1) * (s * 0.16);
        const fx = (f.cx + Math.cos(st * f.px) * f.ax) * cols;
        const fy = (f.cy + Math.sin(st * f.py) * f.ay) * rows + wiggle;
        const gx = Math.round(fx);
        const gy = Math.round(fy);
        if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
          const col = s === 1 || s === 3 ? f.accent : f.body;
          grid[gy * cols + gx] = { ch: f.chars[s], col };
        }
      }
    });

    // 5. Render grid
    for (let y = 0; y < rows; y++) {
      const cy = y * ch + ch / 2;
      for (let x = 0; x < cols; x++) {
        const cell = grid[y * cols + x];
        if (!cell || cell.ch === ' ') continue;
        ctx.fillStyle = cell.col;
        ctx.fillText(cell.ch, x * cw + cw / 2, cy);
      }
    }
  }
  requestAnimationFrame(drawPond);
}

function bootEnhancements() {
  const waitChart = () => {
    if (typeof window.echarts !== 'undefined') renderBenchmarkChart(activeChartKey);
    else setTimeout(waitChart, 80);
  };
  waitChart();
  initLenis();
  initChimeCurtain();
  initAsciiPond();

  if (typeof window.anime === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.anime({
      targets: ['#hl-left', '#hl-right', '.hero__statement', '.hero__controls', '.chime-curtain'],
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 620,
      delay: window.anime.stagger(70),
      easing: 'cubicBezier(0.22, 1, 0.36, 1)',
    });
  }
}
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bootEnhancements);
else bootEnhancements();
