/**
 * ============================================================================
 * HYMN BOOK STUDIO — Modern Admin & Catalog Management Application
 * With Firebase & Master Key Authentication
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Firebase Configuration (Matching hymn-book-690dd)
  // --------------------------------------------------------------------------
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCHxmWSFUbVnWG5YjSpAI0MeLDdgePFWKU",
    authDomain: "hymn-book-690dd.firebaseapp.com",
    projectId: "hymn-book-690dd",
    storageBucket: "hymn-book-690dd.firebasestorage.app",
    messagingSenderId: "230343352269",
    appId: "1:230343352269:web:5fa826619b60063576ee84"
  };

  const STORAGE_KEY_AUTH_SESSION = "hymn_studio_auth_session";
  const STORAGE_KEY_AUTH_USER = "hymn_studio_auth_user";
  const STORAGE_KEY_ACTIVE_APP = "hymn_studio_active_app";

  let firebaseAuth = null;

  // Initialize Firebase if library is available
  try {
    if (typeof firebase !== 'undefined' && firebase.initializeApp) {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      firebaseAuth = firebase.auth();
    }
  } catch (e) {
    console.warn("Firebase initialization warning (using local fallback):", e);
  }

  // --------------------------------------------------------------------------
  // Default Starter Catalogs
  // --------------------------------------------------------------------------
  const DEFAULT_CATALOG_SSS = [
    {
      id: 1203,
      title: "Great Is Thy Faithfulness",
      author: "Thomas O. Chisholm",
      tune: "default.mp3",
      version: 1,
      lyric: `1
Great is Thy faithfulness, O God my Father,
There is no shadow of turning with Thee;
Thou changest not, Thy compassions, they fail not;
As Thou hast been Thou forever wilt be.

Chorus
Great is Thy faithfulness!
Great is Thy faithfulness!
Morning by morning new mercies I see;
All I have needed Thy hand hath provided—
Great is Thy faithfulness, Lord, unto me!

2
Summer and winter, and springtime and harvest,
Sun, moon and stars in their courses above,
Join with all nature in manifold witness
To Thy great faithfulness, mercy and love.

3
Pardon for sin and a peace that endureth,
Thine own dear presence to cheer and to guide;
Strength for today and bright hope for tomorrow,
Blessings all mine, with ten thousand beside!`
    },
    {
      id: 1,
      title: "Praise, my soul, the King of heaven",
      author: "Henry Francis Lyte",
      tune: "default.mp3",
      version: 1,
      lyric: `1
Praise, my soul, the King of heaven;
To His feet thy tribute bring;
Ransomed, healed, restored, forgiven,
Who like thee His praise shall sing?
Praise Him! praise Him!
Praise the everlasting King!

2
Praise Him for His grace and favour
To our fathers in distress;
Praise Him, still the same as ever,
Slow to chide, and swift to bless:
Praise Him! praise Him!
Glorious in His faithfulness!`
    },
    {
      id: 23,
      title: "To God be the glory! great things He hath done",
      author: "Fanny J. Crosby",
      tune: "default.mp3",
      version: 1,
      lyric: `1
To God be the glory, great things He hath done!
So loved He the world that He gave us His Son,
Who yielded His life an atonement for sin,
And opened the Life-gate that all may go in.

Chorus
Praise the Lord, praise the Lord,
Let the earth hear His voice!
Praise the Lord, praise the Lord,
Let the people rejoice!
O come to the Father through Jesus the Son,
And give Him the glory, great things He hath done!`
    }
  ];

  const DEFAULT_CATALOG_WAKOKI = [
    {
      id: 1,
      title: "Girma Ya Tabbata Ga Uba",
      author: "Littafin Waƙoƙi",
      tune: "default.mp3",
      version: 1,
      lyric: `1
Girma ya tabbata ga Uba,
Da Ɗa, da Ruhu Mai Tsarki;
Kamar yadda yake tun farko,
Yanzu da kullum har abada.

Korus
Amin, Amin,
Girma ya tabbata ga Allah,
Amin, Amin,
Har abada abadin!

2
Bari dukan halitta su yabe Shi,
Masu rai da waɗanda ba su da rai;
Gama Shi ne Mahaliccin kowa,
Wanda mulkinSa ba shi da iyaka!

3
Ka tsarkake zukatanmu, Ya Ubangiji,
Ka cika mu da salama da ƙauna;
Domin mu yi rayuwa mai tsarki,
Muna yabon sunanka mai girma.`
    },
    {
      id: 23,
      title: "Yesu Ne Masoyina",
      author: "Littafin Waƙoƙi",
      tune: "default.mp3",
      version: 1,
      lyric: `1
Yesu ne Masoyina,
Ya mutu domin zunubina;
Ya wanke mini zuciyata,
Ya ba ni sabuwar rayuwa.

Korus
Ina son Yesu, Shi ne Sarkina,
Ina son Yesu, Mai Cetona;
Zan bi Shi kullum a kowace rana,
Har in isa can sama!

2
Idan fitina ta same ni,
Yesu yana kusa da ni;
Ba zan ji tsoron kowa ba,
Gama Yana tare da ni ko yaushe.

3
Babu wani aboki kamarsa,
Mai cike da jinƙai da alheri;
Zan dogara gare Shi kullum,
Har zuwa ƙarshen zamani.`
    },
    {
      id: 100,
      title: "Ubangiji Makiyayina Ne",
      author: "Zabura 23 / Littafin Waƙoƙi",
      tune: "default.mp3",
      version: 1,
      lyric: `1
Ubangiji Makiyayina ne,
Ba abin da zan rasa;
Yana kwantar da ni a ciyawa mai laushi,
Yana bishe ni a gefen ruwaye masu dumi.

Korus
Yesu Mai Ceto, Makiyayi mai kyau,
Kare ranmu da alherinka;
Rike hannuna a kan hanya,
Har zuwa gidan salama!

2
Koda na bi ta kwazazzabon inuwar mutuwa,
Ba zan ji tsoron mugunta ba;
Gama Kana tare da ni koyaushe,
Sandanka da ƙorarka suna ta'azantar da ni.

3
Lallai alheri da jinƙai za su bi ni,
Dukan kwanakin raina;
Zan kuma zauna a gidan Ubangiji,
Har abada abadin.`
    }
  ];

  // --------------------------------------------------------------------------
  // Multi-App Configuration Registry
  // --------------------------------------------------------------------------
  const APPS_CONFIG = {
    sss: {
      id: "sss",
      name: "Sacred Songs & Solos",
      shortName: "SSS",
      description: "English Hymnal Catalog",
      storageKeyCatalog: "hymn_studio_catalog_sss",
      legacyCatalogKey: "hymn_studio_catalog_v2", // Auto-migrates from previous version
      storageKeyVersion: "hymn_studio_version_sss",
      legacyVersionKey: "hymn_studio_manifest_version",
      exportFileName: "hymn_updates.json",
      defaultVersion: 2,
      numberPrefix: "Hymn #",
      defaultCatalog: DEFAULT_CATALOG_SSS
    },
    wakoki: {
      id: "wakoki",
      name: "Littafin Waƙoƙi",
      shortName: "Littafin Waƙoƙi",
      description: "Hausa Hymnal Catalog",
      storageKeyCatalog: "hymn_studio_catalog_wakoki",
      storageKeyVersion: "hymn_studio_version_wakoki",
      exportFileName: "wakoki_updates.json",
      defaultVersion: 1,
      numberPrefix: "Waƙa #",
      defaultCatalog: DEFAULT_CATALOG_WAKOKI
    }
  };

  // --------------------------------------------------------------------------
  // Application State
  // --------------------------------------------------------------------------
  let activeAppId = localStorage.getItem(STORAGE_KEY_ACTIVE_APP) || "sss";
  if (!APPS_CONFIG[activeAppId]) {
    activeAppId = "sss";
  }

  let hymns = [];
  let currentHymnId = 1203;
  let manifestVersion = 2;
  let currentReaderFontSize = 15; // px
  let currentUser = null;

  function getActiveApp() {
    return APPS_CONFIG[activeAppId] || APPS_CONFIG.sss;
  }

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const elements = {
    // Auth Gateway
    authScreen: document.getElementById('authScreen'),
    mainDashboard: document.getElementById('mainDashboard'),
    emailLoginForm: document.getElementById('emailLoginForm'),
    loginEmail: document.getElementById('loginEmail'),
    loginPassword: document.getElementById('loginPassword'),
    btnLoginSubmit: document.getElementById('btnLoginSubmit'),
    loginBtnText: document.getElementById('loginBtnText'),
    loginBtnSpinner: document.getElementById('loginBtnSpinner'),
    btnGoogleSignIn: document.getElementById('btnGoogleSignIn'),
    authAlert: document.getElementById('authAlert'),
    btnTogglePwd: document.getElementById('btnTogglePwd'),
    linkCreateAdmin: document.getElementById('linkCreateAdmin'),
    rememberMe: document.getElementById('rememberMe'),

    // App Switcher & Subtitle
    appSelector: document.getElementById('appSelector'),
    brandAppSubtitle: document.getElementById('brandAppSubtitle'),

    // User Profile & Logout
    userEmailDisplay: document.getElementById('userEmailDisplay'),
    userAvatar: document.getElementById('userAvatar'),
    btnLogout: document.getElementById('btnLogout'),

    // Header & Stats
    headerManifestVer: document.getElementById('headerManifestVer'),
    headerTotalHymns: document.getElementById('headerTotalHymns'),
    btnNewHymn: document.getElementById('btnNewHymn'),
    btnImportModal: document.getElementById('btnImportModal'),
    btnExportModal: document.getElementById('btnExportModal'),
    btnGuideModal: document.getElementById('btnGuideModal'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    iconMoon: document.getElementById('iconMoon'),
    iconSun: document.getElementById('iconSun'),

    // Sidebar
    catalogSearch: document.getElementById('catalogSearch'),
    btnClearSearch: document.getElementById('btnClearSearch'),
    catalogCount: document.getElementById('catalogCount'),
    catalogSort: document.getElementById('catalogSort'),
    hymnList: document.getElementById('hymnList'),

    // Editor Form
    editorBadge: document.getElementById('editorBadge'),
    editorCurrentTitle: document.getElementById('editorCurrentTitle'),
    hymnForm: document.getElementById('hymnForm'),
    hymnId: document.getElementById('hymnId'),
    hymnTitle: document.getElementById('hymnTitle'),
    titleCharCount: document.getElementById('titleCharCount'),
    hymnAuthor: document.getElementById('hymnAuthor'),
    hymnTune: document.getElementById('hymnTune'),
    btnPreviewTune: document.getElementById('btnPreviewTune'),
    adminAudioPreview: document.getElementById('adminAudioPreview'),
    hymnVersion: document.getElementById('hymnVersion'),
    hymnLyric: document.getElementById('hymnLyric'),
    stanzasCount: document.getElementById('stanzasCount'),
    wordCount: document.getElementById('wordCount'),
    btnInsertVerse: document.getElementById('btnInsertVerse'),
    btnInsertChorus: document.getElementById('btnInsertChorus'),
    btnFormatLyric: document.getElementById('btnFormatLyric'),
    btnDuplicateHymn: document.getElementById('btnDuplicateHymn'),
    btnDeleteHymn: document.getElementById('btnDeleteHymn'),
    btnSaveHymn: document.getElementById('btnSaveHymn'),

    // Phone Preview
    phoneMockup: document.getElementById('phoneMockup'),
    previewTitle: document.getElementById('previewTitle'),
    previewSubtitle: document.getElementById('previewSubtitle'),
    previewTune: document.getElementById('previewTune'),
    previewHymnTitle: document.getElementById('previewHymnTitle'),
    previewHymnAuthor: document.getElementById('previewHymnAuthor'),
    previewLyricsBody: document.getElementById('previewLyricsBody'),
    btnFontDecrease: document.getElementById('btnFontDecrease'),
    btnFontIncrease: document.getElementById('btnFontIncrease'),
    btnToggleSerif: document.getElementById('btnToggleSerif'),
    btnPreviewTheme: document.getElementById('btnPreviewTheme'),

    // Export Modal
    exportModal: document.getElementById('exportModal'),
    btnCloseExportModal: document.getElementById('btnCloseExportModal'),
    btnCancelExport: document.getElementById('btnCancelExport'),
    exportTargetApp: document.getElementById('exportTargetApp'),
    exportFilenameHeader: document.getElementById('exportFilenameHeader'),
    btnDownloadJsonText: document.getElementById('btnDownloadJsonText'),
    exportManifestVersion: document.getElementById('exportManifestVersion'),
    btnIncrementVer: document.getElementById('btnIncrementVer'),
    exportReleaseNotes: document.getElementById('exportReleaseNotes'),
    exportCount: document.getElementById('exportCount'),
    exportJsonCode: document.getElementById('exportJsonCode'),
    btnCopyJson: document.getElementById('btnCopyJson'),
    btnDownloadJson: document.getElementById('btnDownloadJson'),

    // Import Modal
    importModal: document.getElementById('importModal'),
    btnCloseImportModal: document.getElementById('btnCloseImportModal'),
    btnCancelImport: document.getElementById('btnCancelImport'),
    importTargetApp: document.getElementById('importTargetApp'),
    dropZone: document.getElementById('dropZone'),
    fileInput: document.getElementById('fileInput'),
    importJsonText: document.getElementById('importJsonText'),
    btnExecuteImport: document.getElementById('btnExecuteImport'),

    // Guide Modal
    guideModal: document.getElementById('guideModal'),
    btnCloseGuideModal: document.getElementById('btnCloseGuideModal'),
    btnCloseGuide: document.getElementById('btnCloseGuide'),
    tabBtnSSS: document.getElementById('tabBtnSSS'),
    tabBtnWakoki: document.getElementById('tabBtnWakoki'),
    tabBtnFlutter: document.getElementById('tabBtnFlutter'),
    guidePaneSSS: document.getElementById('guidePaneSSS'),
    guidePaneWakoki: document.getElementById('guidePaneWakoki'),
    guidePaneFlutter: document.getElementById('guidePaneFlutter'),
    guideVersionTargetSSS: document.getElementById('guideVersionTargetSSS'),
    guideVersionTargetWakoki: document.getElementById('guideVersionTargetWakoki'),

    // Toast
    toastContainer: document.getElementById('toastContainer')
  };

  // --------------------------------------------------------------------------
  // Authentication System
  // --------------------------------------------------------------------------
  function checkAuthentication() {
    // 1. Check if Firebase has an active session
    if (firebaseAuth) {
      firebaseAuth.onAuthStateChanged((user) => {
        if (user) {
          onLoginSuccess(user.email || 'Firebase Admin', user.photoURL);
        } else {
          // Check local stored session
          const savedSession = localStorage.getItem(STORAGE_KEY_AUTH_SESSION);
          const savedUser = localStorage.getItem(STORAGE_KEY_AUTH_USER);
          const savedPhoto = localStorage.getItem('hymn_studio_auth_photo');
          if (savedSession === 'active' && savedUser) {
            onLoginSuccess(savedUser, savedPhoto);
          } else {
            showLoginScreen();
          }
        }
      });
    } else {
      // Offline/Local check
      const savedSession = localStorage.getItem(STORAGE_KEY_AUTH_SESSION);
      const savedUser = localStorage.getItem(STORAGE_KEY_AUTH_USER);
      const savedPhoto = localStorage.getItem('hymn_studio_auth_photo');
      if (savedSession === 'active' && savedUser) {
        onLoginSuccess(savedUser, savedPhoto);
      } else {
        showLoginScreen();
      }
    }
  }

  function showLoginScreen() {
    elements.authScreen.classList.remove('hidden');
    elements.mainDashboard.classList.add('hidden');
    elements.loginEmail.focus();
  }

  function onLoginSuccess(userIdentifier, photoUrl = null) {
    currentUser = userIdentifier;
    localStorage.setItem(STORAGE_KEY_AUTH_SESSION, 'active');
    localStorage.setItem(STORAGE_KEY_AUTH_USER, userIdentifier);
    if (photoUrl) {
      localStorage.setItem('hymn_studio_auth_photo', photoUrl);
    }

    elements.userEmailDisplay.textContent = userIdentifier;

    const savedPhoto = photoUrl || localStorage.getItem('hymn_studio_auth_photo');
    if (savedPhoto) {
      elements.userAvatar.innerHTML = `<img src="${savedPhoto}" alt="Avatar">`;
    } else {
      elements.userAvatar.textContent = (userIdentifier[0] || 'A').toUpperCase();
    }

    elements.authScreen.classList.add('hidden');
    elements.mainDashboard.classList.remove('hidden');

    showToast(`Welcome back, ${userIdentifier}!`, 'success');
  }

  function logout() {
    if (firebaseAuth) {
      firebaseAuth.signOut().catch(() => {});
    }
    localStorage.removeItem(STORAGE_KEY_AUTH_SESSION);
    localStorage.removeItem(STORAGE_KEY_AUTH_USER);
    localStorage.removeItem('hymn_studio_auth_photo');
    elements.userAvatar.innerHTML = 'A';
    currentUser = null;
    showToast("You have been signed out.", "info");
    showLoginScreen();
  }

  function handleGoogleSignIn() {
    if (!firebaseAuth) {
      showAuthError("Firebase is not initialized or offline. Please use Master Key tab.");
      return;
    }

    setLoginLoading(true);
    hideAuthError();

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    firebaseAuth.signInWithPopup(provider)
      .then((result) => {
        setLoginLoading(false);
        const user = result.user;
        onLoginSuccess(user.email, user.photoURL);
      })
      .catch((error) => {
        setLoginLoading(false);
        if (error.code === 'auth/popup-closed-by-user') {
          return;
        }
        let msg = error.message;
        if (error.code === 'auth/operation-not-allowed') {
          msg = "Google Sign-In is not enabled yet in your Firebase Console. Go to Authentication > Sign-in method and enable 'Google'.";
        } else if (error.code === 'auth/unauthorized-domain') {
          msg = `Domain not authorized. Please add '${window.location.hostname}' to Firebase Console > Authentication > Settings > Authorized domains.`;
        } else if (error.code === 'auth/operation-not-supported-in-this-environment') {
          msg = "Google popup sign-in requires running on http/https (e.g. your web hosting or localhost), not local file:// protocol.";
        }
        showAuthError(msg);
      });
  }

  function handleFirebaseLogin() {
    const email = elements.loginEmail.value.trim();
    const password = elements.loginPassword.value;

    if (!email || !password) {
      showAuthError("Please enter both email and password.");
      return;
    }

    setLoginLoading(true);
    hideAuthError();

    if (!firebaseAuth) {
      showAuthError("Firebase authentication service is unavailable. Please check your internet connection.");
      setLoginLoading(false);
      return;
    }

    firebaseAuth.signInWithEmailAndPassword(email, password)
      .then((userCredential) => {
        setLoginLoading(false);
        onLoginSuccess(userCredential.user.email);
      })
      .catch((error) => {
        setLoginLoading(false);
        let msg = "Invalid credentials. Please verify your email and password.";
        if (error.code === 'auth/operation-not-allowed') {
          msg = "Email/Password sign-in is not enabled in Firebase Console > Authentication > Sign-in method.";
        } else if (error.code === 'auth/user-not-found') {
          msg = "No user found with this email. Create the admin user in Firebase Console > Authentication > Users.";
        } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          msg = "Incorrect password. Please try again.";
        } else if (error.message) {
          msg = error.message;
        }
        showAuthError(msg);
      });
  }

  function showAuthError(msg) {
    elements.authAlert.textContent = msg;
    elements.authAlert.classList.remove('hidden');
  }

  function hideAuthError() {
    elements.authAlert.classList.add('hidden');
  }

  function setLoginLoading(loading) {
    if (loading) {
      elements.loginBtnText.classList.add('hidden');
      elements.loginBtnSpinner.classList.remove('hidden');
      elements.btnLoginSubmit.disabled = true;
    } else {
      elements.loginBtnText.classList.remove('hidden');
      elements.loginBtnSpinner.classList.add('hidden');
      elements.btnLoginSubmit.disabled = false;
    }
  }

  // --------------------------------------------------------------------------
  // Catalog Initialization & LocalStorage Persistence
  // --------------------------------------------------------------------------
  function init() {
    checkAuthentication();
    updateAppSwitcherUI();
    loadSavedCatalog();
    setupEventListeners();
    renderCatalogList();
    loadHymnIntoEditor(currentHymnId);
  }

  function switchApp(newAppId) {
    if (!APPS_CONFIG[newAppId] || newAppId === activeAppId) return;

    saveCurrentFormIfModified();

    activeAppId = newAppId;
    localStorage.setItem(STORAGE_KEY_ACTIVE_APP, activeAppId);

    updateAppSwitcherUI();
    loadSavedCatalog();

    elements.catalogSearch.value = '';
    elements.btnClearSearch.classList.add('hidden');
    renderCatalogList();

    if (hymns.length > 0) {
      loadHymnIntoEditor(hymns[0].id);
    }

    showToast(`Switched catalog to ${getActiveApp().name}`, 'info');
  }

  function updateAppSwitcherUI() {
    const app = getActiveApp();
    if (elements.appSelector && elements.appSelector.value !== activeAppId) {
      elements.appSelector.value = activeAppId;
    }
    if (elements.brandAppSubtitle) {
      elements.brandAppSubtitle.textContent = app.shortName || 'CMS';
    }
    if (elements.exportTargetApp) {
      elements.exportTargetApp.textContent = app.name;
    }
    if (elements.exportFilenameHeader) {
      elements.exportFilenameHeader.textContent = app.exportFileName;
    }
    if (elements.btnDownloadJsonText) {
      elements.btnDownloadJsonText.textContent = `Download ${app.exportFileName}`;
    }
    if (elements.importTargetApp) {
      elements.importTargetApp.textContent = app.name;
    }
  }

  function loadSavedCatalog() {
    const app = getActiveApp();
    try {
      let savedJson = localStorage.getItem(app.storageKeyCatalog);
      let savedVer = localStorage.getItem(app.storageKeyVersion);

      // Auto-migrate legacy key for Sacred Songs & Solos
      if (!savedJson && app.legacyCatalogKey) {
        savedJson = localStorage.getItem(app.legacyCatalogKey);
        if (savedJson) {
          localStorage.setItem(app.storageKeyCatalog, savedJson);
        }
      }
      if (!savedVer && app.legacyVersionKey) {
        savedVer = localStorage.getItem(app.legacyVersionKey);
        if (savedVer) {
          localStorage.setItem(app.storageKeyVersion, savedVer);
        }
      }

      if (savedJson) {
        const parsed = JSON.parse(savedJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          hymns = parsed;
        } else {
          hymns = [...app.defaultCatalog];
        }
      } else {
        hymns = [...app.defaultCatalog];
      }

      if (savedVer) {
        manifestVersion = parseInt(savedVer, 10) || app.defaultVersion;
      } else {
        manifestVersion = app.defaultVersion;
      }
    } catch (e) {
      console.warn("Could not load from localStorage, using default catalog:", e);
      hymns = [...app.defaultCatalog];
      manifestVersion = app.defaultVersion;
    }

    if (hymns.length > 0) {
      currentHymnId = hymns[0].id;
    }
    updateHeaderStats();
  }

  function saveCatalogToStorage() {
    const app = getActiveApp();
    try {
      localStorage.setItem(app.storageKeyCatalog, JSON.stringify(hymns));
      localStorage.setItem(app.storageKeyVersion, manifestVersion.toString());
    } catch (e) {
      console.error("Storage error:", e);
    }
    updateHeaderStats();
  }

  function updateHeaderStats() {
    elements.headerTotalHymns.textContent = hymns.length;
    elements.headerManifestVer.textContent = `v${manifestVersion}`;
    if (elements.guideVersionTargetSSS) {
      const sssVer = localStorage.getItem(APPS_CONFIG.sss.storageKeyVersion) || APPS_CONFIG.sss.defaultVersion;
      elements.guideVersionTargetSSS.textContent = sssVer;
    }
    if (elements.guideVersionTargetWakoki) {
      const wakokiVer = localStorage.getItem(APPS_CONFIG.wakoki.storageKeyVersion) || APPS_CONFIG.wakoki.defaultVersion;
      elements.guideVersionTargetWakoki.textContent = wakokiVer;
    }
  }

  // --------------------------------------------------------------------------
  // Catalog Rendering & Filtering
  // --------------------------------------------------------------------------
  function renderCatalogList() {
    const query = elements.catalogSearch.value.trim().toLowerCase();
    const sortVal = elements.catalogSort.value;

    let filtered = hymns.filter(h => {
      if (!query) return true;
      const idMatch = h.id.toString().includes(query);
      const titleMatch = (h.title || '').toLowerCase().includes(query);
      const authorMatch = (h.author || '').toLowerCase().includes(query);
      const lyricMatch = (h.lyric || '').toLowerCase().includes(query);
      return idMatch || titleMatch || authorMatch || lyricMatch;
    });

    filtered.sort((a, b) => {
      if (sortVal === 'id-asc') return a.id - b.id;
      if (sortVal === 'id-desc') return b.id - a.id;
      if (sortVal === 'title-asc') return (a.title || '').localeCompare(b.title || '');
      return 0;
    });

    elements.catalogCount.textContent = `${filtered.length} of ${hymns.length} hymns`;
    elements.hymnList.innerHTML = '';

    if (filtered.length === 0) {
      elements.hymnList.innerHTML = `
        <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
          No matching hymns found.
        </div>
      `;
      return;
    }

    filtered.forEach(hymn => {
      const card = document.createElement('div');
      card.className = `hymn-card ${hymn.id === currentHymnId ? 'active' : ''}`;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.innerHTML = `
        <span class="hymn-id-badge">#${hymn.id}</span>
        <div class="hymn-card-info">
          <div class="hymn-card-title">${escapeHtml(hymn.title || 'Untitled')}</div>
          <div class="hymn-card-meta">${escapeHtml(hymn.author || 'Author unknown')}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        saveCurrentFormIfModified();
        loadHymnIntoEditor(hymn.id);
      });

      elements.hymnList.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // Editor Form & Live Phone Preview Synchronization
  // --------------------------------------------------------------------------
  function loadHymnIntoEditor(id) {
    const hymn = hymns.find(h => h.id === id);
    if (!hymn) return;

    const app = getActiveApp();
    currentHymnId = id;
    elements.hymnId.value = hymn.id;
    elements.hymnTitle.value = hymn.title || '';
    elements.hymnAuthor.value = hymn.author || '';
    elements.hymnTune.value = hymn.tune || '';
    if (elements.adminAudioPreview && !elements.adminAudioPreview.paused) {
      elements.adminAudioPreview.pause();
    }
    if (elements.btnPreviewTune) {
      elements.btnPreviewTune.textContent = '▶ Test';
    }
    elements.hymnVersion.value = hymn.version || 1;
    elements.hymnLyric.value = hymn.lyric || '';

    elements.editorBadge.textContent = `${app.numberPrefix}${hymn.id}`;
    elements.editorCurrentTitle.textContent = hymn.title || 'Untitled';
    elements.titleCharCount.textContent = `${(hymn.title || '').length} characters`;

    updateLyricStats();
    updateLivePreview();

    document.querySelectorAll('.hymn-card').forEach(card => {
      const isCardActive = card.querySelector('.hymn-id-badge').textContent === `#${id}`;
      card.classList.toggle('active', isCardActive);
    });
  }

  function updateLyricStats() {
    const text = elements.hymnLyric.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    elements.wordCount.textContent = `${words} words`;

    const stanzas = text.split(/\n\s*\n/).filter(s => s.trim().length > 0);
    elements.stanzasCount.textContent = `${stanzas.length} Stanza${stanzas.length === 1 ? '' : 's'}`;
  }

  function updateLivePreview() {
    const app = getActiveApp();
    const title = elements.hymnTitle.value.trim() || (app.id === 'wakoki' ? 'Waƙa Mara Take' : 'Untitled Hymn');
    const id = elements.hymnId.value || '0';
    const author = elements.hymnAuthor.value.trim() || (app.id === 'wakoki' ? 'Littafin Waƙoƙi' : 'Traditional');
    const tune = elements.hymnTune.value.trim() || 'default.mp3';
    const rawLyrics = elements.hymnLyric.value;

    elements.previewTitle.textContent = title;
    elements.previewSubtitle.textContent = `${app.numberPrefix}${id}`;
    elements.previewHymnTitle.textContent = title;
    elements.previewHymnAuthor.textContent = author;
    elements.previewTune.textContent = tune;

    renderFormattedPhoneLyrics(rawLyrics);
  }

  function renderFormattedPhoneLyrics(text) {
    elements.previewLyricsBody.innerHTML = '';
    if (!text.trim()) {
      elements.previewLyricsBody.innerHTML = `
        <div style="opacity: 0.5; text-align: center; padding: 2rem 0; font-style: italic;">
          Start typing stanzas in the editor to see live mobile preview...
        </div>
      `;
      return;
    }

    const blocks = text.split(/\n\s*\n/).filter(b => b.trim().length > 0);

    blocks.forEach(block => {
      const lines = block.trim().split('\n');
      const firstLine = lines[0].trim();

      const isNumHeader = /^[0-9]+[\.\)]?$/.test(firstLine);
      const isChorus = /^chorus|refrain|korus|amshi/i.test(firstLine);

      const blockDiv = document.createElement('div');

      if (isChorus) {
        blockDiv.className = 'phone-chorus-block';
        const contentLines = lines.slice(1);
        blockDiv.innerHTML = `
          <div class="phone-chorus-label">${escapeHtml(firstLine)}</div>
          <div>${contentLines.map(l => escapeHtml(l)).join('<br>')}</div>
        `;
      } else if (isNumHeader) {
        blockDiv.className = 'phone-verse-block';
        const contentLines = lines.slice(1);
        blockDiv.innerHTML = `
          <div class="phone-verse-num">${escapeHtml(firstLine)}</div>
          <div>${contentLines.map(l => escapeHtml(l)).join('<br>')}</div>
        `;
      } else {
        blockDiv.className = 'phone-verse-block';
        blockDiv.innerHTML = `
          <div>${lines.map(l => escapeHtml(l)).join('<br>')}</div>
        `;
      }

      elements.previewLyricsBody.appendChild(blockDiv);
    });
  }

  // --------------------------------------------------------------------------
  // Hymn Actions: Save, Create, Duplicate, Delete
  // --------------------------------------------------------------------------
  function saveCurrentHymn() {
    const id = parseInt(elements.hymnId.value, 10);
    const title = elements.hymnTitle.value.trim();
    const lyric = elements.hymnLyric.value.trim();
    const author = elements.hymnAuthor.value.trim();
    const tune = elements.hymnTune.value.trim();
    const version = parseInt(elements.hymnVersion.value, 10) || 1;

    if (!id || id <= 0) {
      showToast("Please enter a valid positive Hymn ID", "error");
      elements.hymnId.focus();
      return;
    }

    if (!title) {
      showToast("Please enter a Hymn Title", "error");
      elements.hymnTitle.focus();
      return;
    }

    if (!lyric) {
      showToast("Please provide lyrics/stanzas for this hymn", "error");
      elements.hymnLyric.focus();
      return;
    }

    const existingIndex = hymns.findIndex(h => h.id === id);
    const hymnObj = {
      id,
      title,
      author: author || null,
      tune: tune || 'default.mp3',
      lyric,
      version
    };

    if (existingIndex >= 0) {
      const app = getActiveApp();
      hymns[existingIndex] = hymnObj;
      showToast(`Saved changes to ${app.numberPrefix}${id}: "${title}"`, "success");
    } else {
      const app = getActiveApp();
      hymns.push(hymnObj);
      showToast(`Created new ${app.numberPrefix}${id}: "${title}"`, "success");
    }

    currentHymnId = id;
    saveCatalogToStorage();
    renderCatalogList();
    const app = getActiveApp();
    elements.editorBadge.textContent = `${app.numberPrefix}${id}`;
    elements.editorCurrentTitle.textContent = title;
  }

  function createNewHymn() {
    saveCurrentFormIfModified();

    const app = getActiveApp();
    const maxId = hymns.reduce((max, h) => Math.max(max, h.id || 0), 0);
    const nextId = maxId > 0 ? maxId + 1 : (app.id === 'wakoki' ? 1 : 1204);

    const isWakoki = app.id === 'wakoki';
    const defaultTitle = isWakoki ? "Sabuwar Waƙa" : "New Hymn";
    const defaultLyric = isWakoki
      ? `1\nRubuta ayar farko a nan...\n\nKorus\nRubuta amshin korus a nan...\n\n2\nRubuta aya ta biyu a nan...`
      : `1\nEnter first stanza here...\n\nChorus\nEnter chorus refrain here...\n\n2\nEnter second stanza here...`;

    const newHymn = {
      id: nextId,
      title: defaultTitle,
      author: isWakoki ? "Littafin Waƙoƙi" : "",
      tune: "default.mp3",
      version: 1,
      lyric: defaultLyric
    };

    hymns.unshift(newHymn);
    currentHymnId = nextId;
    saveCatalogToStorage();
    renderCatalogList();
    loadHymnIntoEditor(nextId);
    elements.hymnTitle.focus();
    elements.hymnTitle.select();
    showToast(`Drafted new ${app.numberPrefix}${nextId}`, "success");
  }

  function duplicateCurrentHymn() {
    const app = getActiveApp();
    const current = hymns.find(h => h.id === currentHymnId);
    if (!current) return;

    const maxId = hymns.reduce((max, h) => Math.max(max, h.id || 0), 0);
    const nextId = maxId + 1;

    const clone = {
      ...current,
      id: nextId,
      title: `${current.title} (${app.id === 'wakoki' ? 'Kofi' : 'Copy'})`,
      version: 1
    };

    hymns.push(clone);
    currentHymnId = nextId;
    saveCatalogToStorage();
    renderCatalogList();
    loadHymnIntoEditor(nextId);
    showToast(`Cloned into ${app.numberPrefix}${nextId}`, "success");
  }

  function deleteCurrentHymn() {
    if (hymns.length <= 1) {
      showToast("Cannot delete the last remaining hymn in the catalog", "error");
      return;
    }

    const app = getActiveApp();
    const hymn = hymns.find(h => h.id === currentHymnId);
    if (!hymn) return;

    if (!confirm(`Are you sure you want to delete ${app.numberPrefix}${hymn.id} ("${hymn.title}")?`)) {
      return;
    }

    hymns = hymns.filter(h => h.id !== currentHymnId);
    currentHymnId = hymns[0].id;
    saveCatalogToStorage();
    renderCatalogList();
    loadHymnIntoEditor(currentHymnId);
    showToast(`${app.numberPrefix}${hymn.id} deleted`, "success");
  }

  function saveCurrentFormIfModified() {
    const id = parseInt(elements.hymnId.value, 10);
    if (!id) return;
    const existing = hymns.find(h => h.id === id);
    if (existing) {
      existing.title = elements.hymnTitle.value.trim() || existing.title;
      existing.author = elements.hymnAuthor.value.trim() || existing.author;
      existing.tune = elements.hymnTune.value.trim() || existing.tune;
      existing.version = parseInt(elements.hymnVersion.value, 10) || existing.version;
      existing.lyric = elements.hymnLyric.value || existing.lyric;
      saveCatalogToStorage();
    }
  }

  // --------------------------------------------------------------------------
  // Smart Lyric Formatter & Snippet Inserts
  // --------------------------------------------------------------------------
  function autoFormatLyrics() {
    const raw = elements.hymnLyric.value;
    if (!raw.trim()) return;

    const app = getActiveApp();
    const isWakoki = app.id === 'wakoki';

    let cleaned = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const rawBlocks = cleaned.split(/\n\s*\n/).filter(b => b.trim().length > 0);

    const formattedBlocks = rawBlocks.map(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length === 0) return '';

      if (/^chorus|refrain|korus|amshi/i.test(lines[0])) {
        lines[0] = isWakoki ? 'Korus' : 'Chorus';
      }

      return lines.join('\n');
    });

    const result = formattedBlocks.filter(b => b.length > 0).join('\n\n');
    elements.hymnLyric.value = result;
    updateLyricStats();
    updateLivePreview();
    showToast("Standardized stanzas and line breaks", "success");
  }

  function insertVerseSnippet() {
    const app = getActiveApp();
    const isWakoki = app.id === 'wakoki';
    const raw = elements.hymnLyric.value;
    const stanzas = raw.split(/\n\s*\n/).filter(s => s.trim().length > 0);
    const nextVerseNum = stanzas.length + 1;

    const snippet = isWakoki
      ? `\n\n${nextVerseNum}\nRubuta aya ta ${nextVerseNum} a nan...`
      : `\n\n${nextVerseNum}\nEnter stanza ${nextVerseNum} lyrics here...`;
    elements.hymnLyric.value += snippet;
    updateLyricStats();
    updateLivePreview();
    elements.hymnLyric.focus();
  }

  function insertChorusSnippet() {
    const app = getActiveApp();
    const isWakoki = app.id === 'wakoki';
    const snippet = isWakoki
      ? `\n\nKorus\nRubuta amshin korus a nan...`
      : `\n\nChorus\nEnter chorus lines here...`;
    elements.hymnLyric.value += snippet;
    updateLyricStats();
    updateLivePreview();
    elements.hymnLyric.focus();
  }

  // --------------------------------------------------------------------------
  // Export Manifest & JSON Generator
  // --------------------------------------------------------------------------
  function openExportModal() {
    saveCurrentFormIfModified();

    const app = getActiveApp();

    // Automatically increase manifest version count by 1 on every export click
    manifestVersion = (parseInt(manifestVersion, 10) || 1) + 1;
    saveCatalogToStorage();
    updateHeaderStats();

    if (elements.exportTargetApp) elements.exportTargetApp.textContent = app.name;
    if (elements.exportFilenameHeader) elements.exportFilenameHeader.textContent = app.exportFileName;
    if (elements.btnDownloadJsonText) elements.btnDownloadJsonText.textContent = `Download ${app.exportFileName}`;

    elements.exportManifestVersion.value = manifestVersion;
    elements.exportCount.textContent = hymns.length;

    renderExportJson();
    elements.exportModal.classList.remove('hidden');
    showToast(`Manifest version automatically increased to v${manifestVersion}`, "info");
  }

  function renderExportJson() {
    const app = getActiveApp();
    const ver = parseInt(elements.exportManifestVersion.value, 10) || manifestVersion;
    const notes = elements.exportReleaseNotes.value.trim() || `Catalog update for ${app.name}`;

    const exportPayload = {
      app_id: app.id,
      app_name: app.name,
      manifest_version: ver,
      notes: notes,
      hymns: hymns.map(h => ({
        id: h.id,
        title: h.title,
        author: h.author || null,
        lyric: h.lyric,
        tune: h.tune || "default.mp3",
        version: h.version || 1
      }))
    };

    const jsonString = JSON.stringify(exportPayload, null, 2);
    elements.exportJsonCode.textContent = jsonString;
  }

  function copyExportJsonToClipboard() {
    const jsonString = elements.exportJsonCode.textContent;
    navigator.clipboard.writeText(jsonString).then(() => {
      showToast("JSON copied to clipboard!", "success");
    }).catch(err => {
      showToast("Unable to copy: " + err, "error");
    });
  }

  function downloadExportJsonFile() {
    const app = getActiveApp();
    const ver = parseInt(elements.exportManifestVersion.value, 10) || manifestVersion;
    manifestVersion = ver;
    saveCatalogToStorage();
    updateHeaderStats();

    const jsonString = elements.exportJsonCode.textContent;
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = app.exportFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`Downloaded ${app.exportFileName} (Version ${ver})!`, "success");
    elements.exportModal.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // Import JSON Modal & Processing
  // --------------------------------------------------------------------------
  function openImportModal() {
    const app = getActiveApp();
    if (elements.importTargetApp) {
      elements.importTargetApp.textContent = app.name;
    }
    elements.importJsonText.value = '';
    elements.importModal.classList.remove('hidden');
  }

  function handleFileSelect(file) {
    if (!file || !file.name.endsWith('.json')) {
      showToast("Please upload a valid .json file", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      elements.importJsonText.value = e.target.result;
      showToast(`Loaded file ${file.name}`, "success");
    };
    reader.readAsText(file);
  }

  function executeImport() {
    const raw = elements.importJsonText.value.trim();
    if (!raw) {
      showToast("Please paste JSON or drop a file first", "error");
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      let incomingHymns = [];
      let incomingVersion = null;

      if (Array.isArray(parsed)) {
        incomingHymns = parsed;
      } else if (parsed && typeof parsed === 'object') {
        if (parsed.manifest_version) {
          incomingVersion = parseInt(parsed.manifest_version, 10);
        }
        if (Array.isArray(parsed.hymns)) {
          incomingHymns = parsed.hymns;
        }
      }

      if (incomingHymns.length === 0) {
        showToast("No hymns array found in JSON payload", "error");
        return;
      }

      const mode = document.querySelector('input[name="importMode"]:checked').value;

      if (mode === 'replace') {
        hymns = incomingHymns.map(sanitizeHymn);
      } else {
        incomingHymns.forEach(item => {
          const sanitized = sanitizeHymn(item);
          const idx = hymns.findIndex(h => h.id === sanitized.id);
          if (idx >= 0) {
            hymns[idx] = sanitized;
          } else {
            hymns.push(sanitized);
          }
        });
      }

      if (incomingVersion && incomingVersion > manifestVersion) {
        manifestVersion = incomingVersion;
      }

      saveCatalogToStorage();
      renderCatalogList();
      if (hymns.length > 0) {
        loadHymnIntoEditor(hymns[0].id);
      }

      elements.importModal.classList.add('hidden');
      showToast(`Successfully imported ${incomingHymns.length} hymns (${mode} mode)!`, "success");
    } catch (err) {
      showToast("Failed to parse JSON: " + err.message, "error");
    }
  }

  function sanitizeHymn(raw) {
    return {
      id: parseInt(raw.id, 10) || Math.floor(Math.random() * 9000 + 1000),
      title: (raw.title || 'Untitled').toString(),
      author: raw.author ? raw.author.toString() : null,
      tune: raw.tune ? raw.tune.toString() : 'default.mp3',
      lyric: (raw.lyric || '').toString(),
      version: parseInt(raw.version, 10) || 1
    };
  }

  // --------------------------------------------------------------------------
  // Guide Modal Tabs & Navigation
  // --------------------------------------------------------------------------
  function setupGuideTabs() {
    const tabs = [
      { btn: elements.tabBtnSSS, pane: elements.guidePaneSSS },
      { btn: elements.tabBtnWakoki, pane: elements.guidePaneWakoki },
      { btn: elements.tabBtnFlutter, pane: elements.guidePaneFlutter }
    ];

    tabs.forEach(({ btn, pane }) => {
      if (!btn || !pane) return;
      btn.addEventListener('click', () => {
        tabs.forEach(t => {
          if (t.btn) t.btn.classList.remove('active');
          if (t.pane) t.pane.classList.remove('active');
        });
        btn.classList.add('active');
        pane.classList.add('active');
      });
    });
  }

  function openGuideModal() {
    if (activeAppId === 'wakoki' && elements.tabBtnWakoki) {
      elements.tabBtnWakoki.click();
    } else if (elements.tabBtnSSS) {
      elements.tabBtnSSS.click();
    }
    elements.guideModal.classList.remove('hidden');
  }

  // --------------------------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------------------------
  function setupEventListeners() {
    // Google Sign-In & Email Submissions
    if (elements.btnGoogleSignIn) {
      elements.btnGoogleSignIn.addEventListener('click', handleGoogleSignIn);
    }

    elements.emailLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleFirebaseLogin();
    });

    // Password Visibility Toggle
    elements.btnTogglePwd.addEventListener('click', () => {
      const type = elements.loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
      elements.loginPassword.setAttribute('type', type);
      elements.btnTogglePwd.textContent = type === 'password' ? '👁' : '🔒';
    });

    // Logout
    elements.btnLogout.addEventListener('click', logout);

    // Help Link
    elements.linkCreateAdmin.addEventListener('click', (e) => {
      e.preventDefault();
      alert("Admin Setup Instructions:\n\n1. In your Firebase Console (hymn-book-690dd), go to Authentication > Sign-in method.\n2. Enable 'Google' for one-click Google account login.\n3. (Optional) Enable 'Email/Password' and add your administrator user in the Users tab.\n\nOnly authorized accounts in your Firebase project can access this dashboard.");
    });

    // App Switcher Dropdown (Clean CSS3 Dropdown)
    if (elements.appSelector) {
      elements.appSelector.addEventListener('change', (e) => {
        switchApp(e.target.value);
      });
    }

    setupGuideTabs();

    // Header Actions
    elements.btnNewHymn.addEventListener('click', createNewHymn);
    elements.btnImportModal.addEventListener('click', openImportModal);
    elements.btnExportModal.addEventListener('click', openExportModal);
    elements.btnGuideModal.addEventListener('click', openGuideModal);

    // Theme Toggle
    elements.btnThemeToggle.addEventListener('click', () => {
      document.body.classList.toggle('theme-light');
      const isLight = document.body.classList.contains('theme-light');
      elements.iconMoon.classList.toggle('hidden', isLight);
      elements.iconSun.classList.toggle('hidden', !isLight);
    });

    // Sidebar Search & Sort
    elements.catalogSearch.addEventListener('input', () => {
      elements.btnClearSearch.classList.toggle('hidden', !elements.catalogSearch.value);
      renderCatalogList();
    });
    elements.btnClearSearch.addEventListener('click', () => {
      elements.catalogSearch.value = '';
      elements.btnClearSearch.classList.add('hidden');
      renderCatalogList();
    });
    elements.catalogSort.addEventListener('change', renderCatalogList);

    // Live Editor Inputs -> Preview Sync
    elements.hymnTitle.addEventListener('input', () => {
      elements.editorCurrentTitle.textContent = elements.hymnTitle.value || 'Untitled';
      elements.titleCharCount.textContent = `${elements.hymnTitle.value.length} characters`;
      updateLivePreview();
    });
    elements.hymnId.addEventListener('input', () => {
      elements.editorBadge.textContent = `Hymn #${elements.hymnId.value || '0'}`;
      updateLivePreview();
    });
    elements.hymnAuthor.addEventListener('input', updateLivePreview);
    elements.hymnTune.addEventListener('input', () => {
      if (elements.adminAudioPreview && !elements.adminAudioPreview.paused) {
        elements.adminAudioPreview.pause();
      }
      if (elements.btnPreviewTune) {
        elements.btnPreviewTune.textContent = '▶ Test';
      }
      updateLivePreview();
    });

    if (elements.btnPreviewTune && elements.adminAudioPreview) {
      elements.btnPreviewTune.addEventListener('click', () => {
        const url = (elements.hymnTune.value || '').trim();
        if (!url) {
          showToast('Please enter an MP3 tune URL to test.', 'info');
          return;
        }
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          showToast('Local asset filename entered. Only web URLs (http/https) can be streamed/tested in browser.', 'info');
          return;
        }
        if (!elements.adminAudioPreview.paused) {
          elements.adminAudioPreview.pause();
          elements.btnPreviewTune.textContent = '▶ Test';
          showToast('Audio preview paused.', 'info');
        } else {
          elements.adminAudioPreview.src = url;
          elements.adminAudioPreview.play().then(() => {
            elements.btnPreviewTune.textContent = '⏸ Stop';
            showToast('Streaming audio tune preview...', 'success');
          }).catch(err => {
            showToast('Failed to play audio stream: ' + err.message, 'error');
            elements.btnPreviewTune.textContent = '▶ Test';
          });
        }
      });

      elements.adminAudioPreview.addEventListener('ended', () => {
        elements.btnPreviewTune.textContent = '▶ Test';
      });
    }
    elements.hymnLyric.addEventListener('input', () => {
      updateLyricStats();
      updateLivePreview();
    });

    // Editor Action Buttons
    elements.btnSaveHymn.addEventListener('click', saveCurrentHymn);
    elements.btnDuplicateHymn.addEventListener('click', duplicateCurrentHymn);
    elements.btnDeleteHymn.addEventListener('click', deleteCurrentHymn);
    elements.btnFormatLyric.addEventListener('click', autoFormatLyrics);
    elements.btnInsertVerse.addEventListener('click', insertVerseSnippet);
    elements.btnInsertChorus.addEventListener('click', insertChorusSnippet);

    // Phone Reader Controls
    elements.btnFontDecrease.addEventListener('click', () => {
      if (currentReaderFontSize > 12) {
        currentReaderFontSize -= 1;
        elements.previewLyricsBody.style.fontSize = `${currentReaderFontSize}px`;
      }
    });
    elements.btnFontIncrease.addEventListener('click', () => {
      if (currentReaderFontSize < 24) {
        currentReaderFontSize += 1;
        elements.previewLyricsBody.style.fontSize = `${currentReaderFontSize}px`;
      }
    });
    elements.btnToggleSerif.addEventListener('click', () => {
      elements.phoneMockup.classList.toggle('sans-font');
    });
    elements.btnPreviewTheme.addEventListener('click', () => {
      elements.phoneMockup.classList.toggle('light-reader');
    });

    // Export Modal Events
    elements.btnCloseExportModal.addEventListener('click', () => elements.exportModal.classList.add('hidden'));
    elements.btnCancelExport.addEventListener('click', () => elements.exportModal.classList.add('hidden'));
    elements.exportManifestVersion.addEventListener('input', renderExportJson);
    elements.exportReleaseNotes.addEventListener('input', renderExportJson);
    if (elements.btnIncrementVer) {
      elements.btnIncrementVer.addEventListener('click', () => {
        let current = parseInt(elements.exportManifestVersion.value, 10) || manifestVersion;
        current += 1;
        elements.exportManifestVersion.value = current;
        manifestVersion = current;
        saveCatalogToStorage();
        updateHeaderStats();
        renderExportJson();
        showToast(`Version manually bumped to v${current}`, "info");
      });
    }
    elements.btnCopyJson.addEventListener('click', copyExportJsonToClipboard);
    elements.btnDownloadJson.addEventListener('click', downloadExportJsonFile);

    // Import Modal Events
    elements.btnCloseImportModal.addEventListener('click', () => elements.importModal.classList.add('hidden'));
    elements.btnCancelImport.addEventListener('click', () => elements.importModal.classList.add('hidden'));
    elements.btnExecuteImport.addEventListener('click', executeImport);
    elements.fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFileSelect(e.target.files[0]);
      }
    });

    // Drag and Drop
    elements.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      elements.dropZone.classList.add('drag-active');
    });
    elements.dropZone.addEventListener('dragleave', () => {
      elements.dropZone.classList.remove('drag-active');
    });
    elements.dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      elements.dropZone.classList.remove('drag-active');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileSelect(e.dataTransfer.files[0]);
      }
    });

    // Guide Modal
    elements.btnCloseGuideModal.addEventListener('click', () => elements.guideModal.classList.add('hidden'));
    elements.btnCloseGuide.addEventListener('click', () => elements.guideModal.classList.add('hidden'));

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveCurrentHymn();
      }
      if (e.key === 'Escape') {
        elements.exportModal.classList.add('hidden');
        elements.importModal.classList.add('hidden');
        elements.guideModal.classList.add('hidden');
      }
    });
  }

  // --------------------------------------------------------------------------
  // Helper Utilities
  // --------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Start Application
  window.addEventListener('DOMContentLoaded', init);
})();
