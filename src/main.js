const STORAGE_KEY = "eathwm_user";
const CLIENT_ID_KEY = "eathwm_client_id";
const THEME_KEY = "eathwm_theme";
const tg = window.Telegram?.WebApp ?? null;
const WEBAPP_URL = window.location.origin;

// Инициализация Telegram WebApp
function initTelegram() {
  if (!tg) {
    console.log('[Telegram] WebApp not available');
    return;
  }

  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#0e1117');
    tg.setBackgroundColor?.('#0e1117');
    console.log('[Telegram] WebApp initialized');
  } catch (e) {
    console.error('[Telegram] Init error:', e);
  }
}

// Запуск инициализации
initTelegram();

const root = document.getElementById("root");
console.log('[init] root element:', root ? 'found' : 'NOT FOUND');

// Применение сохранённой темы при загрузке
function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.style.setProperty('--bg', '#f0f2f5');
    root.style.setProperty('--bg-soft', 'rgba(255, 255, 255, 0.9)');
    root.style.setProperty('--bg-card', 'rgba(255, 255, 255, 0.95)');
    root.style.setProperty('--bg-card-strong', 'rgba(255, 255, 255, 0.98)');
    root.style.setProperty('--text', '#1a202c');
    root.style.setProperty('--muted', '#64748b');
    root.style.setProperty('--line', 'rgba(148, 163, 184, 0.25)');
    root.style.setProperty('--card-border', '#e2e8f0');
    root.style.setProperty('--btn-bg', '#f1f5f9');
    root.style.setProperty('--btn-hover', '#e2e8f0');
    root.style.setProperty('--shadow', '0 2px 8px rgba(0, 0, 0, 0.08)');
    root.setAttribute('data-theme', 'light');
  } else {
    root.style.setProperty('--bg', '#0e1117');
    root.style.setProperty('--bg-soft', 'rgba(22, 27, 38, 0.9)');
    root.style.setProperty('--bg-card', 'rgba(22, 27, 38, 0.85)');
    root.style.setProperty('--bg-card-strong', 'rgba(14, 17, 23, 0.98)');
    root.style.setProperty('--text', '#e8edf5');
    root.style.setProperty('--muted', '#8a95a8');
    root.style.setProperty('--line', 'rgba(148, 163, 184, 0.12)');
    root.style.setProperty('--card-border', '#232b3a');
    root.style.setProperty('--btn-bg', 'rgba(15, 23, 42, 0.8)');
    root.style.setProperty('--btn-hover', 'rgba(15, 23, 42, 0.9)');
    root.style.setProperty('--shadow', '0 24px 64px rgba(0, 0, 0, 0.28)');
    root.setAttribute('data-theme', 'dark');
  }
  localStorage.setItem(THEME_KEY, theme);
}

// Загрузка темы из localStorage
function loadTheme() {
  return localStorage.getItem(THEME_KEY) || 'dark';
}

// Применение темы при старте
applyTheme(loadTheme());

const FOOD_DATABASE = {
  chicken: { id: "food-1", name: "Курица отварная (100 г)", calories: 165, protein: 31, fats: 3.6, carbs: 0, category: "lunch" },
  apple: { id: "food-3", name: "Яблоко (1 шт)", calories: 95, protein: 0.5, fats: 0.3, carbs: 25, category: "snack" },
  egg: { id: "food-4", name: "Яйцо куриное (1 шт)", calories: 78, protein: 6.3, fats: 5.3, carbs: 0.6, category: "breakfast" },
  rice: { id: "food-5", name: "Рис вареный (100 г)", calories: 130, protein: 2.7, fats: 0.3, carbs: 28, category: "lunch" },
  tomato: { id: "food-6", name: "Помидор (1 шт)", calories: 18, protein: 0.9, fats: 0.2, carbs: 3.9, category: "snack" },
};

const FAVORITE_ITEMS = [
  { id: "1", name: "Омлет из 2 яиц", image: "🍳", calories: 186, protein: 12.6 },
  { id: "2", name: "Куриная грудка с рисом", image: "🍗", calories: 295, protein: 33.7 },
  { id: "3", name: "Яблоко", image: "🍎", calories: 95, protein: 0.5 },
];

const DEFAULT_QUESTS = [
  { id: "q1", title: "Завтрак чемпиона", description: "Съешь сбалансированный завтрак", points: 3, completed: false },
  { id: "q2", title: "Обед вовремя", description: "Пообедай в удобное для тебя время", points: 3, completed: false },
  { id: "q3", title: "Легкий ужин", description: "Ужин без переедания после 20:00", points: 3, completed: false },
  { id: "q4", title: "Гидратация", description: "Выпей не меньше 4 стаканов воды", points: 2, completed: false },
];

const GOAL_TEXT = {
  lose: "С этим планом ты будешь снижать вес безопасно и стабильно.",
  maintain: "С этим планом ты сможешь удерживать текущую форму и самочувствие.",
  gain: "С этим планом ты будешь набирать массу без хаоса в рационе.",
};

const GOAL_LABEL = {
  lose: "Снижение веса",
  maintain: "Поддержание",
  gain: "Набор массы",
};

const ACTIVITY_LABEL = {
  "1.2": "Сидячий образ жизни",
  "1.375": "Легкая активность",
  "1.55": "Средняя активность",
  "1.725": "Высокая активность",
};

const ACHIEVEMENT_TIER_EMOJI = {
  legendary: '👑',
  epic: '🏆',
  rare: '💎',
  common: '⭐',
};

function achievementImageUrl(achievementId) {
  return `/api/achievements/${encodeURIComponent(achievementId)}/image`;
}

function buildAchievementCardsHtml(list, userData) {
  const unlocked = new Map(
    (userData?.achievements || []).map((a) => [a.id, a.unlockedAt])
  );
  if (!Array.isArray(list) || list.length === 0) {
    return `<div class="achievement-loading muted tiny">Загрузка списка…</div>`;
  }
  return list
    .map((t) => {
      const isOpen = unlocked.has(t.id);
      const tier = t.tier || "common";
      const emoji = ACHIEVEMENT_TIER_EMOJI[tier] || ACHIEVEMENT_TIER_EMOJI.common;
      const imgSrc = achievementImageUrl(t.id);
      return `
            <div class="achievement-card ${isOpen ? "achievement-card--open" : "achievement-card--locked"}">
              <div class="achievement-card-icon-wrap">
                <img class="achievement-card-img" src="${imgSrc}" alt="" loading="lazy" onerror="this.classList.add('achievement-card-img--hide')" />
                <span class="achievement-card-fallback">${emoji}</span>
              </div>
              <div class="achievement-card-body">
                <div class="achievement-card-title">${escapeHtml(t.title || t.id)}</div>
                <div class="achievement-card-desc">${escapeHtml(t.description || "")}</div>
                <div class="achievement-card-meta">
                  <span class="achievement-card-points">+${t.points ?? 0} 🪙</span>
                  <span class="achievement-card-tier">${escapeHtml(tier)}</span>
                  ${isOpen ? `<span class="achievement-card-date">${escapeHtml(String(unlocked.get(t.id) || "").slice(0, 10))}</span>` : `<span class="achievement-card-locked-label">закрыто</span>`}
                </div>
              </div>
            </div>`;
    })
    .join("");
}

const TIPS = [
  "Водный баланс низок. Стакан воды?",
  "Небольшая прогулка после еды поможет и энергии, и аппетиту.",
  "Старайся есть медленно — мозгу нужно 20 минут чтобы понять что ты сыт.",
  "Белок на завтрак снижает тягу к сладкому в течение дня.",
  "Выпей стакан воды перед едой — это уменьшит порцию.",
  "Овощи занимают половину тарелки — это норма, не диета.",
  "Сон меньше 7 часов повышает аппетит на 20%.",
  "Добавь зелень в любое блюдо — это витамины без калорий.",
  "Ешь из небольшой тарелки — мозг воспринимает её как полную.",
  "Перекус орехами лучше чем печенье — и сытнее, и полезнее.",
  "Записывай еду сразу — память часто занижает порции.",
  "Регулярность важнее идеального питания.",
  "Сахар в напитках не даёт ощущения сытости — лучше вода.",
  "Приготовь еду заранее — голод не лучший советчик.",
  "Стрик — это мотивация. Не прерывай его сегодня!",
  "Клетчатка из овощей даёт сытость без лишних калорий.",
  "Простые углеводы на завтрак вызывают голод через час.",
  "Держи полезные перекусы на виду — фрукты, орехи, йогурт.",
  "Читай этикетки: скрытый сахар есть в соусах и готовых продуктах.",
  "Не ешь перед экраном — мозг не фиксирует насыщение.",
  "Тренировка с утра помогает контролировать аппетит весь день.",
  "Замени майонез на греческий йогурт — меньше калорий, больше белка.",
  "Ешь сначала белок и овощи, потом гарнир — так съешь меньше.",
  "Не держи дома то, что не планируешь есть — соблазн пройдёт.",
  "Восстановление после тренировки важнее самой тренировки.",
  "Кофеин перед тренировкой повышает расход калорий на 10-15%.",
  "Не пропускай завтрак — это снижает риск вечернего переедания.",
  "Добавь специи в еду — вкуснее и немного ускоряет метаболизм.",
  "Ходи пешком после ужина — улучшит сон и пищеварение.",
  "Пей воду комнатной температуры — организм тратит калории на нагрев.",
  "Не ешь за 2-3 часа до сна — улучшит качество отдыха.",
  "Замороженные овощи не уступают свежим по пользе.",
  "Цельнозерновой хлеб даёт больше сытости чем белый.",
  "Жуй тщательно — это помогает пищеварению и насыщению.",
  "Не пей калории — соки и газировки лучше заменить водой.",
  "Планируй приёмы пищи — спонтанные решения ведут к срывам.",
  "Держи порции под контролем — используй кухонные весы.",
  "Не награждай себя едой за достижения — найди другой стимул.",
  "Усталость часто маскируется под голод — сначала отдохни.",
  "Белок в каждом приёме пищи помогает держать мышцы.",
];

function getDailyTip() {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return TIPS[dayOfYear % TIPS.length];
}

function updatePlanBadge(user) {
  const badge = document.getElementById('plan-badge');
  if (!badge) return;
  if (user.premium) {
    badge.textContent = 'PREMIUM ✨';
    badge.style.color = '#4ade80';
  } else {
    badge.textContent = 'FREE PLAN';
    badge.style.color = '#4ade80';
  }
}

const appState = {
  screen: "onboarding",
  previousScreen: null,
  userData: null,
  recipes: [],
  foods: [],
  recipesLoaded: false,
  recipesError: false,
  navDelegateAttached: false,
  onboardingStep: 0,
  lastOnboardingStep: 0,
  lastOnboardingFormGender: "M",
  lastOnboardingFormGoal: "lose",
  lastOnboardingFormActivity: 1.2,
  onboardingError: "",
  onboardingForm: {
    nickname: "",
    age: 25,
    height: 170,
    weight: 60,
    gender: "M",
    goal: "lose",
    activity: 1.375,
    targetWeight: 60,
  },
  quests: structuredClone(DEFAULT_QUESTS),
  recipeCategory: null,
  lastRecipeCategory: null,
  selectedRecipeId: null,
  lastSelectedRecipeId: null,
  kitchen: {
    step: 0,
    category: "lunch",
    query: "",
    selectedFoodId: null,
    quantity: 1,
    aiQuantity: 1,
    cameraMode: false,
    cameraStream: null,
    cameraReady: false,
  },
  lastKitchenStep: -1,
  lastKitchenAiResult: null,
  profileEditMode: false,
  profileWeightDraft: 0,
  profileHasChanges: false,
  premiumModalOpen: false,
  promoModalOpen: false,
  manualModalOpen: false,
  aiParseResult: null,
  shoppingList: [],
  lastShoppingList: [],
  smartKitchenModalOpen: false,
  lastSmartKitchenModalOpen: false,
  smartKitchenMealType: 'lunch',
  lastSmartKitchenMealType: 'lunch',
  smartKitchenRecipes: [],
  lastSmartKitchenRecipes: [],
  selectedRecipeDetail: null, // рецепт для детального просмотра
  lastSelectedRecipeDetail: null,
  recipeVariants: [], // варианты рецепта (адаптации AI Chef)
  aiChefWorking: false, // AI Chef дорабатывает
  lastAiChefWorking: false,
  weighModalOpen: false,
  weighModalTab: 'new',
  measureModalOpen: false,
  measureModalTab: 'new',
  journalModalOpen: false,
  mealDetailsModalOpen: false,
  journalTab: 'days',
  journalSelectedDate: new Date().toISOString().split('T')[0],
  statsPeriod: 'week',
  statsPeriodHandlersAttached: false,
  dynamicsPeriod: '1m',
  dynamicsHandlersAttached: false,
  statsData: null,
  statsView: 'calories', // 'calories' или 'macros'
  workoutExerciseModalOpen: false,
  workoutDetailModalOpen: false,
  workoutRenameMode: false,
  aiInputModalOpen: false,
  currentWorkoutId: null,
  currentWorkoutDetail: null,
  workoutDetailData: null,
  lastWorkoutModalOpen: false,
  lastWorkoutExerciseModalOpen: false,
  lastMealFavorites: [], // Для отслеживания изменений в избранных блюдах
  lastRecipeFavorites: [], // Для отслеживания изменений в избранных рецептах
  lastWorkouts: 0,
  lastWorkoutDetailId: null,
  termsModalOpen: false,
  privacyModalOpen: false,
  deleteModalOpen: false,
  // Друзья
  friendsTab: 'myCircle',
  lastFriendsTab: 'myCircle',
  friendsData: { friends: [], events: [], count: 0 },
  friendsSearchQuery: '',
  friendsSearchResult: null,
  friendsHandlersAttached: false,
  kitchenHandlersAttached: false,
  // Лидерборд
  leaderboardData: { players: [], myPosition: null, myExp: 0 },
  activeLeague: 'bronze',
  lastActiveLeague: 'bronze',
  leaderboardTab: 'league',
  aiAnalysisResult: null,
  aiAnalysisModalOpen: false,
  lastLeaderboardTab: 'league',
  rewardsModalOpen: false,
  achievementsModalOpen: false,
  achievementTemplates: null,
  workoutModalOpen: false,
  workouts: null,
  recipesTab: 'recipes',
  lastRecipesTab: 'recipes',
  // Кэш для предотвращения повторных рендеров
  screenCache: new Map(),
  lastScreen: null,
  eventsAttached: false,
  statsPeriodHandlersAttached: false,
  activeHeaderPage: null,
};

window.appState = appState;

// Функции для тренировок (должны быть определены до первого рендера)
window.startNewWorkout = async function() {
  console.log('[workout] Клик по таймеру - начало новой тренировки...');
  const identity = getClientIdentity();
  try {
    console.log('[workout] external_id:', identity.externalId);
    const user = await apiJson('/api/workout/start', {
      method: 'POST',
      body: JSON.stringify({ external_id: identity.externalId }),
    });
    console.log('[workout] Тренировка создана:', user);
    syncUserState(user);
    await loadWorkouts();
    console.log('[workout] Загружены тренировки:', appState.workouts);
    const latestWorkout = appState.workouts[0];
    if (latestWorkout) {
      console.log('[workout] Открываем тренировку:', latestWorkout.id);
      appState.currentWorkoutId = latestWorkout.id;
      appState.screen = 'workoutActive';
      render();
    }
  } catch (error) {
    console.error('[workout] Ошибка:', error);
    notify('Не удалось начать тренировку');
  }
};

// Запуск загрузки приложения
boot();

async function boot() {
  console.log('[boot] Starting...');
  
  // Сохраняем параметр screen до загрузки
  const urlParams = new URLSearchParams(window.location.search);
  const screenParam = urlParams.get('screen');
  
  const identity = getClientIdentity();
  console.log('[boot] Identity:', identity);

  appState.onboardingForm.targetWeight = appState.onboardingForm.weight;
  if (identity.telegramFirstName || identity.telegramUsername) {
    appState.onboardingForm.nickname = identity.telegramFirstName || identity.telegramUsername;
  }

  const path = window.location.pathname;
  if (path === "/earn") {
    appState.screen = "earn";
  }
  if (path === "/premium") {
    appState.screen = "premium";
  }

  console.log('[boot] Начинаем загрузку, external_id:', identity.externalId);

  try {
    const bootstrap = await apiJson(`/api/bootstrap?external_id=${encodeURIComponent(identity.externalId)}`);
    console.log('[boot] Bootstrap получен, user:', bootstrap.user ? 'есть' : 'null');

    appState.recipes = bootstrap.recipes || [];
    appState.foods = bootstrap.foods || [];
    appState.recipesLoaded = true;
    appState.quests = bootstrap.quests || structuredClone(DEFAULT_QUESTS);
    appState.shoppingList = loadShoppingList();

    if (bootstrap.user) {
      console.log('[boot] Пользователь найден');
      syncUserState(bootstrap.user);
      
      // Обновляем streak_history при входе (отмечаем сегодняшний день)
      if (identity.externalId) {
        updateStreakHistoryOnLogin();
      }
      
      // Применяем screenParam если он есть
      if (screenParam === 'friends') {
        appState.screen = 'friends';
      } else if (screenParam === 'achievements') {
        appState.screen = 'achievements';
      } else if (bootstrap.user.completedIntro) {
        appState.screen = "home";
      } else if (bootstrap.user.dailyCalories > 0) {
        appState.screen = "calorieCalc";
      } else {
        appState.screen = "onboarding";
        appState.onboardingStep = 0;
      }
    } else {
      console.log('[boot] Новый пользователь');
      appState.screen =
        screenParam === 'friends'
          ? 'friends'
          : screenParam === 'achievements'
            ? 'achievements'
            : 'onboarding';
      appState.onboardingStep = 0;
    }
  } catch (error) {
    console.error("Failed to bootstrap app", error);
    appState.recipesError = true;
    appState.recipesLoaded = true;  // Важно для новых пользователей!
    appState.foods = [];
    const savedData = loadUserData();
    if (savedData) {
      console.log('[boot] Загружаем из localStorage');
      appState.userData = savedData;
      appState.profileWeightDraft = savedData.weight;
      if (screenParam === 'friends') {
        appState.screen = 'friends';
      } else if (screenParam === 'achievements') {
        appState.screen = 'achievements';
      } else if (savedData.completedIntro) {
        appState.screen = "home";
      } else if (savedData.dailyCalories > 0) {
        appState.screen = "calorieCalc";
      } else {
        appState.screen = "onboarding";
        appState.onboardingStep = 0;
      }
    } else {
      console.log('[boot] Ошибка, показываем onboarding');
      appState.screen =
        screenParam === 'friends'
          ? 'friends'
          : screenParam === 'achievements'
            ? 'achievements'
            : 'onboarding';
      appState.onboardingStep = 0;
    }
  } finally {
    if (appState.screen === 'achievements') {
      try {
        appState.achievementTemplates = await apiJson('/api/achievements');
      } catch (e) {
        console.warn('[boot] achievements list', e);
        appState.achievementTemplates = [];
      }
    }
    console.log('[boot] Финальный screen:', appState.screen);
    console.log('[boot] Вызов render()...');
    try {
      render();
      console.log('[boot] render() успешно');
    } catch (e) {
      console.error('[boot] render() error:', e);
    }
  }
}

async function loadRecipes() {
  try {
    const response = await fetch("/src/recipes.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Recipes request failed: ${response.status}`);
    }
    appState.recipes = await response.json();
    appState.recipesLoaded = true;
  } catch (error) {
    console.error("Failed to load recipes", error);
    appState.recipes = [];
    appState.recipesLoaded = true;
    appState.recipesError = true;
  }
}

function loadShoppingList() {
  const identity = getClientIdentity();
  const key = 'shopping_list_' + identity.externalId;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveShoppingList(list) {
  const identity = getClientIdentity();
  const key = 'shopping_list_' + identity.externalId;
  localStorage.setItem(key, JSON.stringify(list));
}

function loadUserData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUserData() {
  if (!appState.userData) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.userData));
}

function getClientIdentity() {
  const tgUser = tg?.initDataUnsafe?.user;
  if (tgUser?.id) {
    return {
      externalId: String(tgUser.id),
      telegramUsername: tgUser.username || "",
      telegramFirstName: tgUser.first_name || "",
    };
  }

  let clientId = localStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    const randomPart = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    clientId = `guest-${randomPart}`;
    localStorage.setItem(CLIENT_ID_KEY, clientId);
  }

  return {
    externalId: clientId,
    telegramUsername: "",
    telegramFirstName: "",
  };
}

async function apiJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed: ${response.status}`);
  }

  return response.json();
}

function syncUserState(user) {
  appState.userData = user;
  appState.profileWeightDraft = user.weight;
  appState.quests = user.quests || appState.quests;
  saveUserData();
  // Уведомление о начисленных монетах
  if (user && user.coins_earned > 0 && user.reason) {
    notify(user.reason);
  }
  // Уведомление о достижениях
  if (user && user.achievements_unlocked && user.achievements_unlocked.length > 0) {
    for (const a of user.achievements_unlocked) {
      notify(`🏆 Достижение: ${a.title}! +${a.points} 🪙`);
    }
  }
}

async function updateStreakHistoryOnLogin() {
  if (!appState.userData?.id) return;
  
  try {
    await apiJson('/api/streak/update-history', {
      method: 'POST',
      body: JSON.stringify({
        external_id: appState.userData.id,
      }),
    });
    console.log('[streak] History updated on login');
  } catch (error) {
    console.error('[streak] Ошибка обновления истории:', error);
  }
}

function renderWithTransition() {
  const currentScreen = document.getElementById(`screen-${appState.previousScreen || appState.lastScreen}`);
  const newScreenEl = document.getElementById(`screen-${appState.screen}`);

  // Если экран уже существует - делаем плавный переход
  if (currentScreen && newScreenEl) {
    // Скрываем текущий экран
    currentScreen.style.transition = 'opacity 0.15s ease-out';
    currentScreen.style.opacity = '0';

    setTimeout(() => {
      currentScreen.style.display = 'none';

      // Показываем новый экран
      newScreenEl.style.display = 'block';
      newScreenEl.style.opacity = '0';

      requestAnimationFrame(() => {
        newScreenEl.style.transition = 'opacity 0.15s ease-in';
        newScreenEl.style.opacity = '1';
      });

      updateBottomNav();
      updateHeaderButtons();
    }, 150);
  } else {
    // Если экрана нет - полный рендер
    render();
    // Принудительно вызываем attachEvents() для нового экрана
    if (!appState.eventsAttached) {
      attachEvents();
      appState.eventsAttached = true;
    }
  }
}

async function render() {
  console.log('[render] Вызов, screen:', appState.screen, 'workouts:', appState.workouts);
  console.log('[render] Stack trace:', new Error().stack);
  if (appState._rendering) {
    console.warn('[render] Рекурсивный вызов заблокирован');
    return;
  }
  appState._rendering = true;
  try {
    if (!appState.screen) {
      console.log('[render] screen undefined, ставлю onboarding');
      appState.screen = "onboarding";
    }
    const newScreen = appState.screen;
    const isScreenChange = newScreen !== appState.lastScreen;

    const isFriendsTabChange = appState.friendsTab !== appState.lastFriendsTab;
    
    // Отслеживаем смену вкладки рецептов
    const isRecipesTabChange = appState.recipesTab !== appState.lastRecipesTab;
    
    // Отслеживаем смену категории рецептов
    const isRecipeCategoryChange = appState.recipeCategory !== appState.lastRecipeCategory;

    // Отслеживаем открытие/закрытие рецепта
    const isRecipeOpen = appState.selectedRecipeId !== null && appState.selectedRecipeId !== undefined;
    const wasRecipeOpen = appState.lastSelectedRecipeId !== null && appState.lastSelectedRecipeId !== undefined;
    const isRecipeStateChanged = isRecipeOpen !== wasRecipeOpen;
    
    // Отслеживаем смену ID рецепта (переключение между рецептами)
    const isRecipeIdChange = isRecipeOpen && wasRecipeOpen && appState.selectedRecipeId !== appState.lastSelectedRecipeId;
    
    console.log('[render] isRecipeStateChanged:', isRecipeStateChanged, 'isRecipeIdChange:', isRecipeIdChange, 'isRecipeOpen:', isRecipeOpen, 'wasRecipeOpen:', wasRecipeOpen, 'selectedRecipeId:', appState.selectedRecipeId, 'lastSelectedRecipeId:', appState.lastSelectedRecipeId);

    // Отслеживаем открытие Smart Kitchen
    const isSmartKitchenOpen = appState.smartKitchenModalOpen !== appState.lastSmartKitchenModalOpen;

    // Отслеживаем изменение типа приёма пищи в Smart Kitchen
    const isSmartKitchenMealTypeChange = appState.smartKitchenMealType !== appState.lastSmartKitchenMealType;

    // Отслеживаем изменение списка рецептов в Smart Kitchen
    const isSmartKitchenRecipesChange = JSON.stringify(appState.smartKitchenRecipes) !== JSON.stringify(appState.lastSmartKitchenRecipes);

    // Отслеживаем открытие/закрытие детального рецепта
    const isRecipeDetailChange = appState.selectedRecipeDetail !== appState.lastSelectedRecipeDetail;

    // Отслеживаем AI Chef состояние
    const isAiChefChange = appState.aiChefWorking !== appState.lastAiChefWorking;

    // Отслеживаем изменение списка покупок
    const isShoppingListChange = JSON.stringify(appState.shoppingList) !== JSON.stringify(appState.lastShoppingList);

    // Отслеживаем смену вкладки лидерборда
    const isLeaderboardTabChange = appState.screen === 'leaderboard' && 
      appState.leaderboardTab !== appState.lastLeaderboardTab;
    
    // Отслеживаем смену лиги в лидерборде
    const isLeaderboardLeagueChange = appState.screen === 'leaderboard' &&
      appState.activeLeague !== appState.lastActiveLeague;

    // Отслеживаем смену шага Smart Kitchen
    const isKitchenStepChange = appState.screen === 'smartKitchen' &&
      appState.kitchen.step !== appState.lastKitchenStep;

    // Отслеживаем изменение AI результата на кухне
    const isKitchenAiResultChange = appState.screen === 'smartKitchen' &&
      appState.kitchen.aiResult &&
      (!appState.lastKitchenAiResult || appState.kitchen.aiResult.id !== appState.lastKitchenAiResult.id);

    // Отслеживаем изменение модальных окон тренировки
    const isWorkoutModalChange = appState.workoutModalOpen !== appState.lastWorkoutModalOpen ||
      appState.workoutExerciseModalOpen !== appState.lastWorkoutExerciseModalOpen;

    // Отслеживаем изменение избранного (для обновления страницы favorites)
    const identity = getClientIdentity();
    const favKey = 'meal_favorites_' + identity.externalId;
    const currentMealFavorites = JSON.parse(localStorage.getItem(favKey) || '[]');

    // Отслеживаем изменение рецепов в избранном (userData.favorites)
    const currentRecipeFavorites = appState.userData?.favorites || [];
    const isRecipeFavoritesChange = appState.screen === 'favorites' &&
      JSON.stringify(currentRecipeFavorites) !== JSON.stringify(appState.lastRecipeFavorites || []);

    const isFavoritesChange = appState.screen === 'favorites' &&
      JSON.stringify(currentMealFavorites) !== JSON.stringify(appState.lastMealFavorites || []);

    if (appState.screen === 'favorites') {
      console.log('[render-fav] currentRecipeFavorites:', currentRecipeFavorites);
      console.log('[render-fav] lastRecipeFavorites:', appState.lastRecipeFavorites);
      console.log('[render-fav] isRecipeFavoritesChange:', isRecipeFavoritesChange);
      console.log('[render-fav] currentMealFavorites:', currentMealFavorites);
      console.log('[render-fav] lastMealFavorites:', appState.lastMealFavorites);
      console.log('[render-fav] isFavoritesChange:', isFavoritesChange);
    }

    console.log('[render] Kitchen step debug:', {
      screen: appState.screen,
      currentStep: appState.kitchen.step,
      lastStep: appState.lastKitchenStep,
      isKitchenStepChange: isKitchenStepChange,
      isKitchenAiResultChange: isKitchenAiResultChange
    });

    // При смене экрана или шага онбординга — полный рендер
    const isOnboardingStepChange = (newScreen === "onboarding" || newScreen === "calorieCalc") &&
      appState.lastOnboardingStep !== appState.onboardingStep;

    // Изменение формы онбординга (пол, цель, активность) — нужен полный рендер
    const isOnboardingFormChange = (appState.screen === "onboarding" || appState.screen === "calorieCalc") &&
      (appState.lastOnboardingFormGender !== appState.onboardingForm.gender ||
       appState.lastOnboardingFormGoal !== appState.onboardingForm.goal ||
       appState.lastOnboardingFormActivity !== appState.onboardingForm.activity);

    if (isOnboardingFormChange) {
      console.log('[render] isOnboardingFormChange detected: gender', appState.lastOnboardingFormGender, '->', appState.onboardingForm.gender);
    }

    // Специальная проверка для workout - если данные загрузились или изменились
    const isWorkoutDataLoaded = appState.screen === 'workout' && 
      appState.workouts !== null && 
      appState.workouts !== undefined && 
      appState.lastWorkouts !== (appState.workouts?.length ?? -1);
    
    // Специальная проверка для workoutActive - если тренировка обновилась
    const isWorkoutActiveUpdated = appState.screen === 'workoutActive' && 
      appState.currentWorkoutDetail &&
      appState.lastWorkoutDetailId !== appState.currentWorkoutDetail?.id;
    
    // Специальная проверка для переключения на workoutActive
    const isSwitchToWorkoutActive = appState.screen === 'workoutActive' &&
      appState.lastScreen !== 'workoutActive';

  if (isScreenChange || isOnboardingStepChange || isOnboardingFormChange || isRecipesTabChange || isRecipeCategoryChange || isRecipeStateChanged || isRecipeIdChange || isSmartKitchenOpen || isSmartKitchenMealTypeChange || isSmartKitchenRecipesChange || isRecipeDetailChange || isAiChefChange || isShoppingListChange || isLeaderboardTabChange || isLeaderboardLeagueChange || isKitchenStepChange || isKitchenAiResultChange || isWorkoutModalChange || isWorkoutDataLoaded || isWorkoutActiveUpdated || isSwitchToWorkoutActive || isFavoritesChange || isRecipeFavoritesChange) {
    console.log('[render] Полный рендер! isScreenChange:', isScreenChange, 'isOnboardingStepChange:', isOnboardingStepChange, 'isOnboardingFormChange:', isOnboardingFormChange);
    
    // Блокируем скролл перед переключением
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    // При изменении формы онбординга или шага онбординга - полная перерисовка
    if ((isOnboardingFormChange || isOnboardingStepChange) && !isScreenChange) {
      console.log('[render] Перерисовка онбординга, isOnboardingFormChange:', isOnboardingFormChange, 'isOnboardingStepChange:', isOnboardingStepChange);
      root.innerHTML = `
        <div class="app-shell">
          ${renderScreen()}
        </div>
        ${renderBottomNav()}
        ${renderPremiumModal()}
        ${renderAchievementsModal()}
        ${renderSmartKitchenModal()}
        ${renderRecipeDetail()}
        ${renderWeighModal()}
        ${renderJournalModal()}
        ${renderMealDetailsModal()}
        ${renderWorkoutModal()}
        ${renderWorkoutExerciseModal()}
      `;
      attachEvents();
      appState.eventsAttached = true;
    } else {
      // Быстрое переключение через class вместо innerHTML
      const screens = document.querySelectorAll('.screen-container');
      screens.forEach(s => {
        s.style.display = 'none';
        s.style.opacity = '1';
        s.style.transition = '';
      });

      let targetScreen = document.getElementById(`screen-${newScreen}`);
      if (!targetScreen) {
        // Первый рендер экрана
        root.innerHTML = `
          <div class="app-shell">
            ${renderScreen()}
          </div>
          ${renderBottomNav()}
          ${renderPremiumModal()}
          ${renderAchievementsModal()}
          ${renderPromoModal()}
          ${renderSmartKitchenModal()}
          ${renderRecipeDetail()}
          ${renderWeighModal()}
          ${renderJournalModal()}
          ${renderMealDetailsModal()}
          ${renderWorkoutModal()}
          ${renderWorkoutExerciseModal()}
        `;
        attachEvents();
        appState.eventsAttached = true;
      } else if (isLeaderboardLeagueChange || isLeaderboardTabChange || isKitchenAiResultChange || isWorkoutDataLoaded || isRecipeStateChanged || isRecipeIdChange || isRecipeCategoryChange || isRecipesTabChange || isSmartKitchenOpen || isSmartKitchenMealTypeChange || isSmartKitchenRecipesChange || isRecipeDetailChange || isAiChefChange || isShoppingListChange || isFavoritesChange || isRecipeFavoritesChange) {
        // При смене лиги, вкладки лидерборда, AI результата на кухне, изменении данных тренировок ИЛИ изменении состояния рецепта ИЛИ категории ИЛИ вкладки рецептов ИЛИ Smart Kitchen ИЛИ типа приёма пищи - полная перерисовка контента
        console.log('[render] recipe: перерисовка с изменением рецепта, isRecipeStateChanged:', isRecipeStateChanged, 'isRecipeIdChange:', isRecipeIdChange, 'isRecipeCategoryChange:', isRecipeCategoryChange, 'isRecipesTabChange:', isRecipesTabChange, 'isSmartKitchenOpen:', isSmartKitchenOpen, 'isSmartKitchenMealTypeChange:', isSmartKitchenMealTypeChange);
        root.innerHTML = `
          <div class="app-shell">
            ${renderScreen()}
          </div>
          ${renderBottomNav()}
          ${renderPremiumModal()}
          ${renderAchievementsModal()}
          ${renderPromoModal()}
          ${renderSmartKitchenModal()}
          ${renderRecipeDetail()}
          ${renderWeighModal()}
          ${renderJournalModal()}
          ${renderMealDetailsModal()}
          ${renderWorkoutModal()}
          ${renderWorkoutExerciseModal()}
        `;
        attachEvents();
        appState.eventsAttached = true;
      } else {
        // Показываем существующий экран
        targetScreen.style.display = 'block';
        updateBottomNav();

        // Убедимся, что обработчики событий прикреплены
        if (!appState.eventsAttached) {
          attachEvents();
          appState.eventsAttached = true;
        }
      }
    }

    appState.lastScreen = newScreen;
    appState.lastOnboardingStep = appState.onboardingStep;
    appState.lastOnboardingFormGender = appState.onboardingForm.gender;
    appState.lastOnboardingFormGoal = appState.onboardingForm.goal;
    appState.lastOnboardingFormActivity = appState.onboardingForm.activity;
    appState.lastFriendsTab = appState.friendsTab;
    appState.lastRecipesTab = appState.recipesTab;
    appState.lastRecipeCategory = appState.recipeCategory;
    appState.lastSelectedRecipeId = appState.selectedRecipeId;
    appState.lastSmartKitchenModalOpen = appState.smartKitchenModalOpen;
    appState.lastSmartKitchenMealType = appState.smartKitchenMealType;
    appState.lastSmartKitchenRecipes = JSON.parse(JSON.stringify(appState.smartKitchenRecipes || []));
    appState.lastSelectedRecipeDetail = appState.selectedRecipeDetail ? {...appState.selectedRecipeDetail} : null;
    appState.lastAiChefWorking = appState.aiChefWorking;
    appState.lastShoppingList = JSON.parse(JSON.stringify(appState.shoppingList || []));
    appState.lastLeaderboardTab = appState.leaderboardTab;
    appState.lastActiveLeague = appState.activeLeague;
    appState.lastKitchenAiResult = appState.kitchen.aiResult;
    appState.lastWorkouts = appState.workouts?.length || 0;
    appState.lastWorkoutDetailId = appState.currentWorkoutDetail?.id || null;
    appState.lastMealFavorites = JSON.parse(JSON.stringify(currentMealFavorites || []));
    appState.lastRecipeFavorites = JSON.parse(JSON.stringify(currentRecipeFavorites || []));

    console.log('[render] Before lastKitchenStep update:', {
      currentStep: appState.kitchen.step,
      lastStep: appState.lastKitchenStep
    });

    appState.lastKitchenStep = appState.kitchen.step;

    console.log('[render] After lastKitchenStep update:', {
      currentStep: appState.kitchen.step,
      lastStep: appState.lastKitchenStep
    });

    // Обновляем состояния модальных окон тренировки
    appState.lastWorkoutModalOpen = appState.workoutModalOpen;
    appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;

    // Быстрая синхронизация UI
    syncTelegramUi();
    updateHeaderButtons(null);
    updatePlanBadgeIfVisible();
    
    // Восстанавливаем overflow через 300мс
    setTimeout(() => {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }, 300);

    // Отложенная отрисовка графика
    if (appState.screen === "stats") {
      setTimeout(() => {
        requestAnimationFrame(() => {
          // Загружаем историю веса для графика динамики
          loadWeightHistoryForChart(appState.dynamicsPeriod);
          // Загружаем статистику веса (ИМТ и прогресс)
          loadWeightStats();
        });
      }, 50);
    }
    
    // Загрузка тренировок при переключении на workout экран
    if (appState.screen === "workout") {
      await loadWorkoutHistory();
    }
  } else {
    // Обновление только модальных окон без перерисовки экрана
    updateModalsOnly();
  }
  } catch (e) {
    console.error('[render] Error:', e);
  } finally {
    appState._rendering = false;
  }
}

function updateBottomNav() {
  const navBtns = document.querySelectorAll('.nav-btn');
  navBtns.forEach(btn => {
    const isActive = btn.dataset.nav === appState.screen;
    btn.classList.toggle('active', isActive);
  });
}

function updateHeaderButtons() {
  if (appState.screen === "premium") {
    setActiveHeaderBtn("premium");
  } else if (appState.screen === "earn") {
    setActiveHeaderBtn("earn");
  } else if (appState.screen === "profile") {
    setActiveHeaderBtn("profile");
  } else {
    setActiveHeaderBtn("");
  }
}

function updatePlanBadgeIfVisible() {
  if (appState.userData && (appState.screen === "home" || appState.screen === "calorieCalc")) {
    updatePlanBadge(appState.userData);
  }
}

// Быстрое обновление только модальных окон
function updateModalsOnly() {
  console.log('[updateModalsOnly] Начало обновления модалей');
  const premiumModal = document.querySelector('[data-close-premium]');
  const manualModal = document.querySelector('[data-manual-modal]');
  console.log('[updateModalsOnly] manualModalOpen:', appState.manualModalOpen, 'manualModal в DOM:', !!manualModal);
  const smartKitchenModal = document.querySelector('[data-smart-kitchen-modal]');
  const weighModal = document.querySelector('.weigh-modal-backdrop');
  const measureModal = document.querySelector('.measure-modal-backdrop');
  const journalModal = document.querySelector('.journal-modal');
  const rewardsModal = document.querySelector('.rewards-modal-backdrop');
  const achievementsModal = document.querySelector('.achievements-modal-backdrop');
  const mealDetailsModal = document.querySelector('[data-meal-details-modal]');

  // Сохраняем значение input веса перед удалением модалки
  let savedWeighValue = '';
  let savedWeighFocus = false;
  if (weighModal) {
    const weighInput = document.getElementById('weigh-new-input');
    if (weighInput) {
      savedWeighValue = weighInput.value;
      savedWeighFocus = document.activeElement === weighInput;
    }
  }

  // Сохраняем значения input замеров перед удалением модалки
  let savedMeasureValues = {};
  let savedMeasureFocusField = null;
  if (measureModal) {
    ['chest', 'waist', 'hips', 'thigh', 'arm'].forEach(field => {
      const input = document.getElementById(`measure-${field}`);
      if (input) {
        savedMeasureValues[field] = input.value;
        if (document.activeElement === input) {
          savedMeasureFocusField = field;
        }
      }
    });
  }

  // Сохраняем значение textarea ручного ввода еды
  let savedMealText = '';
  let savedMealFocus = false;
  if (manualModal) {
    const mealTextarea = document.getElementById('meal-text-input');
    if (mealTextarea) {
      savedMealText = mealTextarea.value;
      savedMealFocus = document.activeElement === mealTextarea;
    }
  }

  console.log('[updateModalsOnly] manualModal:', !!manualModal, 'savedMealText:', savedMealText, 'savedMealFocus:', savedMealFocus);
  console.log('[updateModalsOnly] journalModalOpen:', appState.journalModalOpen);
  console.log('[updateModalsOnly] rewardsModalOpen:', appState.rewardsModalOpen);

  const needPremium = renderPremiumModal();
  const needAchievements = renderAchievementsModal();
  const needPromo = renderPromoModal();
  const needManual = renderManualInputModal();
  const needSmartKitchen = renderSmartKitchenModal();
  const needRecipeDetail = renderRecipeDetail();
  const needWeigh = renderWeighModal();
  const needMeasure = renderMeasureModal();
  const needJournal = renderJournalModal();
  const needMealDetails = renderMealDetailsModal();
  const needRewards = renderRewardsModal();
  const needTerms = renderTermsModal();
  const needPrivacy = renderPrivacyModal();
  const needAiAnalysis = renderAiAnalysisModal();
  const needDelete = renderDeleteModal();
  const needWorkout = renderWorkoutModal();
  const needWorkoutExercise = renderWorkoutExerciseModal();
  const needWorkoutDetail = renderWorkoutDetailModal();
  const needAiInput = renderAiInputModal();

  if (premiumModal) premiumModal.remove();
  if (manualModal) {
    console.log('[updateModalsOnly] Удаляю manualModal из DOM');
    manualModal.remove();
    // Сбрасываем флаг
    appState.eventsAttached = false;
  } else {
    console.log('[updateModalsOnly] manualModal НЕ найден в DOM');
  }
  const currentPromoModal = document.querySelector('[data-close-promo]');
  if (currentPromoModal) currentPromoModal.remove();
  if (smartKitchenModal) smartKitchenModal.remove();
  const recipeDetailModal = document.querySelector('[data-recipe-detail]');
  if (recipeDetailModal) recipeDetailModal.remove();
  if (weighModal) weighModal.remove();
  if (measureModal) measureModal.remove();
  const termsModal = document.querySelector('.terms-modal');
  if (termsModal) termsModal.remove();
  const privacyModal = document.querySelector('.privacy-modal');
  if (privacyModal) privacyModal.remove();
  const deleteModal = document.querySelector('.delete-modal');
  if (deleteModal) deleteModal.remove();
  const workoutModal = document.querySelector('[data-close-workout-modal]');
  if (workoutModal) workoutModal.remove();
  const workoutExerciseModal = document.querySelector('[data-close-workout-exercise-modal]');
  if (workoutExerciseModal) workoutExerciseModal.remove();
  const workoutDetailModal = document.querySelector('[data-close-workout-detail="1"]');
  if (workoutDetailModal) workoutDetailModal.remove();
  if (journalModal) {
    journalModal.remove();
    // Сбрасываем флаг, чтобы обработчики прикрепились заново при следующей вставке
    appState.eventsAttached = false;
  }
  if (mealDetailsModal) mealDetailsModal.remove();
  if (rewardsModal) rewardsModal.remove();
  if (achievementsModal) achievementsModal.remove();
  const aiInputModal = document.querySelector('[data-close-ai-input-modal]');
  if (aiInputModal) aiInputModal.remove();

  if (needPremium) root.insertAdjacentHTML('beforeend', needPremium);
  if (needAchievements) root.insertAdjacentHTML('beforeend', needAchievements);
  if (needPromo) root.insertAdjacentHTML('beforeend', needPromo);
  if (needManual && !manualModal) {
    console.log('[updateModalsOnly] Вставляю manualModal в DOM');
    root.insertAdjacentHTML('beforeend', needManual);
    console.log('[updateModalsOnly] Manual модалка вставлена, manualModal был:', !!manualModal, 'savedMealText:', savedMealText);
  } else if (needManual && manualModal) {
    console.log('[updateModalsOnly] Пропускаю вставку manualModal - уже был в DOM');
  } else {
    console.log('[updateModalsOnly] needManual пустой, не вставляю');
  }
  // Вставляем Smart Kitchen модалку
  if (needSmartKitchen) {
    console.log('[updateModalsOnly] Вставляю smartKitchenModal в DOM, step:', appState.kitchen.step);
    root.insertAdjacentHTML('beforeend', needSmartKitchen);
  }
  if (needRecipeDetail) root.insertAdjacentHTML('beforeend', needRecipeDetail);
  if (needWeigh) {
    root.insertAdjacentHTML('beforeend', needWeigh);
    // Восстанавливаем значение input веса после вставки модалки
    if (weighModal) {
      const weighInput = document.getElementById('weigh-new-input');
      if (weighInput) {
        weighInput.value = savedWeighValue;
        // Восстанавливаем фокус
        if (savedWeighFocus) {
          weighInput.focus();
        }
      }
    }
  }
  if (needMeasure) {
    root.insertAdjacentHTML('beforeend', needMeasure);
    // Восстанавливаем значения input замеров после вставки модалки
    if (measureModal) {
      // Восстанавливаем только если модалка уже была открыта (была до перерисовки)
      Object.keys(savedMeasureValues).forEach(field => {
        const input = document.getElementById(`measure-${field}`);
        if (input) {
          // Восстанавливаем значение, даже если оно пустое
          input.value = savedMeasureValues[field] !== undefined ? savedMeasureValues[field] : '';
        }
      });
      // Восстанавливаем фокус на том же input
      if (savedMeasureFocusField) {
        const focusedInput = document.getElementById(`measure-${savedMeasureFocusField}`);
        if (focusedInput) {
          focusedInput.focus();
        }
      }
    }
  }
  if (needManual) {
    root.insertAdjacentHTML('beforeend', needManual);
    console.log('[updateModalsOnly] Manual модалка вставлена, manualModal был:', !!manualModal, 'savedMealText:', savedMealText);
    // Восстанавливаем значение textarea после вставки модалки
    if (manualModal && savedMealText) {
      const mealTextarea = document.getElementById('meal-text-input');
      if (mealTextarea) {
        mealTextarea.value = savedMealText;
        console.log('[updateModalsOnly] Текст восстановлен:', savedMealText);
        // Восстанавливаем фокус если он был
        if (savedMealFocus) {
          setTimeout(() => mealTextarea.focus(), 50);
        }
      } else {
        console.error('[updateModalsOnly] Не удалось найти meal-text-input для восстановления!');
      }
    }
  }
  if (needTerms) root.insertAdjacentHTML('beforeend', needTerms);
  if (needPrivacy) root.insertAdjacentHTML('beforeend', needPrivacy);
  if (needAiAnalysis) root.insertAdjacentHTML('beforeend', needAiAnalysis);
  if (needDelete) root.insertAdjacentHTML('beforeend', needDelete);
  if (needJournal) {
    root.insertAdjacentHTML('beforeend', needJournal);
    console.log('[updateModalsOnly] Журнал вставлен в DOM');

    // Убедимся, что обработчики событий прикреплены
    if (!appState.eventsAttached) {
      attachEvents();
      appState.eventsAttached = true;
    }
  }
  if (needMealDetails) {
    root.insertAdjacentHTML('beforeend', needMealDetails);

    // Убедимся, что обработчики событий прикреплены
    if (!appState.eventsAttached) {
      attachEvents();
      appState.eventsAttached = true;
    }
  }
  if (needRewards) root.insertAdjacentHTML('beforeend', needRewards);
  if (needWorkout) root.insertAdjacentHTML('beforeend', needWorkout);
  if (needWorkoutExercise) root.insertAdjacentHTML('beforeend', needWorkoutExercise);
  if (needWorkoutDetail) root.insertAdjacentHTML('beforeend', needWorkoutDetail);
  if (needAiInput) root.insertAdjacentHTML('beforeend', needAiInput);

  // Подключаем stream к video элементу если камера активна
  console.log('[camera] Проверка подключения stream, cameraMode:', appState.kitchen.cameraMode, 'cameraStream:', !!appState.kitchen.cameraStream);
  if (appState.kitchen.cameraMode && appState.kitchen.cameraStream) {
    setTimeout(() => {
      const video = document.getElementById('camera-video');
      console.log('[camera] Video элемент найден:', !!video, 'srcObject:', video?.srcObject);
      if (video && !video.srcObject) {
        console.log('[camera] Подключаю stream к video');
        console.log('[camera] Stream активен:', appState.kitchen.cameraStream.active);
        console.log('[camera] Stream tracks:', appState.kitchen.cameraStream.getTracks().length);

        video.srcObject = appState.kitchen.cameraStream;

        video.onloadedmetadata = () => {
          console.log('[camera] loadedmetadata событие, размеры:', video.videoWidth, 'x', video.videoHeight);
          appState.kitchen.cameraReady = true;
        };

        video.play().then(() => {
          console.log('[camera] video.play() успешно, readyState:', video.readyState);
        }).catch(err => {
          console.error('[camera] Ошибка при запуске видео:', err);
        });
      }
    }, 100);
  }

  if (needJournal) {
    // WebRTC камера больше не используется — нативная камера через input

    // Добавляем обработчик для поля поиска
    if (appState.screen === 'smartKitchen' && appState.kitchen.step === 2) {
      setTimeout(() => {
        const searchInput = document.getElementById('food-search');
        if (searchInput) {
          searchInput.addEventListener('input', (e) => {
            console.log('[kitchen] Изменение поиска:', e.target.value);
            appState.kitchen.query = e.target.value;
            render();
          });
          console.log('[kitchen] Обработчик поиска добавлен');
        }

        // Отладка кликов на продукты
        const foodButtons = document.querySelectorAll('[data-select-food]');
        foodButtons.forEach(btn => {
          btn.addEventListener('click', (e) => {
            console.log('[kitchen] Клик по продукту (direct):', e.target.closest('[data-select-food]').dataset.selectFood);
          });
        });
        console.log('[kitchen] Обработчики продуктов добавлены, количество:', foodButtons.length);
      }, 100);
    }

    // Если открыт - загружаем данные в зависимости от вкладки
    setTimeout(() => {
      if (appState.journalModalOpen) {
        if (appState.journalTab === 'days') {
          console.log('[updateModalsOnly] Загружаем данные для дней');
          const strip = document.getElementById('week-strip');
          if (strip) {
            renderWeekStrip();
            loadDayData(appState.journalSelectedDate);
          }
        } else if (appState.journalTab === 'stats') {
          console.log('[updateModalsOnly] Загружаем данные для статистики, период:', appState.statsPeriod);
          // Устанавливаем активную кнопку периода
          document.querySelectorAll('.stats-filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.statsPeriod === appState.statsPeriod) {
              btn.classList.add('active');
            }
          });
          // Загружаем статистику
          loadStats(appState.statsPeriod);
        }

        // Прикрепляем обработчики для кнопок статистики каждый раз при открытии модалки
        document.querySelectorAll('[data-stats-period]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const period = btn.dataset.statsPeriod;
            // Проверка premium для МЕСЯЦ и ГОД
            if ((period === 'month' || period === 'year') && !appState.userData?.premium) {
              console.log('[stats] Блокировка: период', period, 'требует Premium');
              showNotification('🔒 Эта функция доступна только Premium пользователям', 'warning');
              return;
            }
            appState.statsPeriod = btn.dataset.statsPeriod;
            document.querySelectorAll('.stats-filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            console.log('[updateModalsOnly] Переключение периода на:', appState.statsPeriod);
            loadStats(appState.statsPeriod);
          });
        });
      }
    }, 150);
  }
  if (needRewards) {
    try {
      root.insertAdjacentHTML('beforeend', needRewards);
      console.log('[updateModalsOnly] Модалка наград вставлена в DOM');
    } catch (e) {
      console.error('[updateModalsOnly] Ошибка вставки модалки наград:', e);
    }
  }
}

function setActiveHeaderBtn(page) {
  const activePage = page || appState.activeHeaderPage;
  document.querySelectorAll('[data-page]').forEach(btn => {
    btn.style.background = btn.dataset.page === activePage ? '#ffffff' : '#1e2737';
  });
}

function renderScreen() {
  const current = appState.screen ?? "onboarding";  // Защита от undefined
  console.log('[renderScreen] current:', current);

  // Ленивый рендер - вызываем только нужную функцию
  let content = '';
  switch (current) {
    case "onboarding": content = renderOnboarding(); break;
    case "calorieCalc": content = renderCalorieCalc(); break;
    case "home": content = renderHome(); break;
    case "smartKitchen": content = renderSmartKitchen(); break;
    case "recipes": content = renderRecipes(); break;
    case "favorites": content = renderFavorites(); break;
    case "stats": content = renderStats(); break;
    case "achievements": content = renderAchievementsScreen(); break;
    case "profile": content = renderProfile(); break;
    case "premium": content = renderPremium(); break;
    case "earn": content = renderEarn(); break;
    case "friends": content = renderFriends(); break;
    case "shop": content = renderShop(); break;
    case "leaderboard": content = renderLeaderboard(); break;
    case "workout": console.log('[renderScreen] Вызов renderWorkoutScreen'); content = renderWorkoutScreen(); break;
    case "workoutActive": content = renderWorkoutActiveScreen(); break;
    case "workoutEdit": content = renderWorkoutEditScreen(); break;
    default: content = renderOnboarding();
  }

  return `<section id="screen-${current}" class="screen-container ${current === appState.screen ? 'active' : ''}" style="display: ${current === appState.screen ? 'block' : 'none'}">
    ${content || renderOnboarding()}
  </section>`;
}

function renderBottomNav() {
  // Показываем навигацию если пользователь завершил онбординг ИЛИ если мы на экране recipes/favorites/stats/profile
  if (!appState.userData && !["recipes", "favorites", "stats", "profile"].includes(appState.screen)) return "";
  if (["onboarding", "calorieCalc"].includes(appState.screen)) return "";

  const items = [
    { id: "home", icon: "🏠", label: "Дом" },
    { id: "recipes", icon: "📖", label: "Книга" },
    { id: "favorites", icon: "❤", label: "Избр." },
    { id: "stats", icon: "📊", label: "График" },
    { id: "profile", icon: "👤", label: "Профиль" },
  ];
  return `
    <nav class="bottom-nav">
      ${items
        .map(
          (item) => `
            <button class="nav-btn ${appState.screen === item.id ? "active" : ""}" data-nav="${item.id}">
              <span class="nav-icon">${item.icon}</span>
              <span class="nav-label">${item.label}</span>
            </button>
          `,
        )
        .join("")}
    </nav>
  `;
}

function renderPremiumModal() {
  if (!appState.premiumModalOpen) return "";
  return `
    <div class="modal-backdrop" data-close-premium="1">
      <div class="modal card panel stack" data-modal="1">
        <div>
          <h2 class="title" style="font-size: 26px;">EathWM Premium</h2>
          <p class="subtitle">Премиум-пакет для персональных рекомендаций, глубокой аналитики и AI-разбора еды.</p>
        </div>
        <div class="stack">
          <div class="pill">✨ AI-распознавание еды по фото</div>
          <div class="pill">📈 Расширенная статистика и тренды</div>
          <div class="pill">🎯 Персональные рекомендации</div>
          <div class="pill">🍽 500+ рецептов под цель</div>
        </div>
        <div class="grid-2">
          <div class="metric"><strong>99</strong><span class="muted tiny">в месяц</span></div>
          <div class="metric"><strong>999</strong><span class="muted tiny">в год</span></div>
        </div>
        <div class="split">
          <button class="btn btn-secondary" data-close-premium="1">Назад</button>
          <button class="btn btn-primary" data-premium-action="1">Попробовать</button>
        </div>
      </div>
    </div>
  `;
}

function renderAchievementsModal() {
  if (!appState.achievementsModalOpen) return "";
  const list = appState.achievementTemplates;
  const total = Array.isArray(list) ? list.length : 0;
  const done =
    appState.userData?.achievementCount ??
    (appState.userData?.achievements?.length ?? 0);
  const cards = buildAchievementCardsHtml(list, appState.userData);

  return `
    <div class="achievements-modal-backdrop" data-close-achievements="1">
      <div class="achievements-modal" data-modal="1" data-stop-close="1">
        <div class="achievements-modal-header">
          <h2 class="achievements-modal-title">Достижения</h2>
          <button type="button" class="achievements-modal-close" data-close-achievements="1" aria-label="Закрыть">×</button>
        </div>
        <p class="achievements-modal-sub">Открыто: <strong>${done}</strong>${total ? ` / ${total}` : ""}. Фото кладите в <code class="tiny">images/achievements/</code> как <code class="tiny">a1.png</code>, <code class="tiny">a2.jpg</code> … (id из бэкенда).</p>
        <div class="achievements-grid">${cards}</div>
      </div>
    </div>
  `;
}

function renderPromoModal() {
  if (!appState.promoModalOpen) return "";
  return `
    <div class="promo-modal-backdrop" data-close-promo="1">
      <div class="promo-modal">
        <div class="promo-modal-header">
          <h2 class="promo-modal-title">Активация промокода</h2>
          <button class="promo-modal-close" data-close-promo="1">×</button>
        </div>
        <input type="text" class="promo-input" id="promo-input" placeholder="EAT-XXXX-XXXX" autocomplete="off" />
        <button class="promo-activate-btn" data-activate-promo="1">АКТИВИРОВАТЬ</button>
        <div class="promo-error" id="promo-error"></div>
        <div class="promo-success" id="promo-success"></div>
      </div>
    </div>
  `;
}

function renderOnboarding() {
  const step = appState.onboardingStep ?? 0;  // Защита от undefined
  const form = appState.onboardingForm;
  const steps = [
    {
      title: "EathWM",
      subtitle: "Telegram Mini App для учета питания и калорий",
      content: `
        <div class="card hero-card panel stack">
          <div style="font-size: 64px; text-align: center;">🥑</div>
          <p class="subtitle" style="text-align: center;">Расскажи о себе, и мы соберем стартовый план по калориям и макросам.</p>
        </div>
      `,
    },
    {
      title: "Твои параметры",
      subtitle: "Нужно несколько базовых значений для расчета",
      content: `
        <div class="stack">
          ${renderRangeCard("Возраст", "onb-age", 13, 100, form.age, "лет")}
          ${renderRangeCard("Рост", "onb-height", 140, 230, form.height, "см")}
          ${renderRangeCard("Вес", "onb-weight", 30, 200, form.weight, "кг")}
        </div>
      `,
    },
    {
      title: "Пол",
      subtitle: "Это влияет на точность расчета базового обмена",
      content: `
        <div class="grid-2">
          <button class="selectable ${form.gender === "F" ? "active" : ""}" data-gender="F">
            <div style="font-size: 52px; text-align: center;">👧</div>
            <div style="text-align:center; font-weight:700;">Женский</div>
          </button>
          <button class="selectable ${form.gender === "M" ? "active" : ""}" data-gender="M">
            <div style="font-size: 52px; text-align: center;">👦</div>
            <div style="text-align:center; font-weight:700;">Мужской</div>
          </button>
        </div>
      `,
    },
    {
      title: "Твоя цель",
      subtitle: "Выбери сценарий, под который считать норму",
      content: `
        <div class="stack">
          ${renderSelectableCard("lose", "🥑", "Сбросить вес", "Умеренный дефицит без жестких ограничений", form.goal, "goal")}
          ${renderSelectableCard("maintain", "⚖", "Удерживать вес", "Стабильный режим и поддержание формы", form.goal, "goal")}
          ${renderSelectableCard("gain", "💪", "Набрать массу", "Контролируемый профицит калорий", form.goal, "goal")}
        </div>
      `,
    },
    {
      title: "Активность",
      subtitle: "Показывает, сколько энергии ты тратишь за день",
      content: `
        <div class="stack">
          ${Object.entries(ACTIVITY_LABEL)
            .map(
              ([value, label]) => `
                <button class="selectable ${Number(value) === form.activity ? "active" : ""}" data-activity="${value}">
                  <div class="row-between">
                    <div>
                      <div style="font-weight:700;">${label}</div>
                      <div class="tiny muted">${activityDescription(value)}</div>
                    </div>
                    <div>${Number(value) === form.activity ? "●" : "○"}</div>
                  </div>
                </button>
              `,
            )
            .join("")}
        </div>
      `,
    },
    {
      title: "Финиш",
      subtitle: "Осталось только имя и целевой вес",
      content: `
        <div class="stack">
          <div class="field">
            <label for="onb-nickname">Имя или ник</label>
            <input id="onb-nickname" class="input ${appState.onboardingError ? "input-error" : ""}" maxlength="20" placeholder="Имя" value="${escapeHtml(form.nickname)}" />
            <div class="tiny ${appState.onboardingError ? "error-text" : "muted"}">
              ${appState.onboardingError || "Пожалуйста, введите имя перед расчетом."}
            </div>
          </div>
          ${renderRangeCard("Целевой вес", "onb-targetWeight", 0, 200, form.targetWeight, "кг")}
        </div>
      `,
    },
  ];
  const current = steps[step];
  return `
    <section class="screen stack-lg">
      <div class="progress-steps">
        ${steps.map((_, index) => `<span class="${index <= step ? "active" : ""}"></span>`).join("")}
      </div>
      <div>
        <h1 class="title">${current.title}</h1>
        <p class="subtitle">${current.subtitle}</p>
      </div>
      ${current.content}
      <div class="split">
        ${step > 0 ? `<button class="btn btn-secondary" data-onboarding-back="1">Назад</button>` : ""}
        <button class="btn btn-primary" data-onboarding-next="1">${step === steps.length - 1 ? "Рассчитать" : "Далее"}</button>
      </div>
    </section>
  `;
}

function renderRangeCard(title, id, min, max, value, unit, step = 1) {
  return `
    <div class="card panel field">
      <label>${title}: <strong style="color:white">${value} ${unit}</strong></label>
      <div class="number-input">
        <button type="button" class="btn-number" data-dec="${id}">−</button>
        <input id="${id}" class="input-number" type="number" min="0" max="${max}" step="${step}" value="${value}" data-unit="${unit}" />
        <button type="button" class="btn-number" data-inc="${id}">+</button>
      </div>
    </div>
  `;
}

function renderSelectableCard(id, icon, title, subtitle, current, key) {
  return `
    <button class="selectable ${current === id ? "active" : ""}" data-${key}="${id}">
      <div class="row" style="gap: 14px;">
        <div style="font-size: 36px;">${icon}</div>
        <div>
          <div style="font-weight: 700;">${title}</div>
          <div class="tiny muted">${subtitle}</div>
        </div>
      </div>
    </button>
  `;
}

function renderCalorieCalc() {
  if (!appState.userData) return "";
  const user = appState.userData;
  const circumference = 2 * Math.PI * 90;
  const progress = circumference * 0.82;
  return `
    <section class="screen stack-lg">
      <div class="ring">
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="#1e293b" stroke-width="8"></circle>
          <circle cx="100" cy="100" r="90" fill="none" stroke="#6fae8d" stroke-width="8" stroke-dasharray="${progress} ${circumference}" stroke-linecap="round"></circle>
        </svg>
        <div class="ring-value">
          <div>
            <div class="ring-number">${user.dailyCalories}</div>
            <div class="muted">ккал / день</div>
          </div>
        </div>
      </div>
      <div class="stack">
        <div style="text-align:center;">
          <h1 class="title">ТВОЯ НОРМА</h1>
          <p class="subtitle">${GOAL_TEXT[user.goal]}</p>
        </div>
        <div class="card panel stack">
          <div class="row-between"><span class="muted">Белки</span><strong>${user.dailyProtein} г</strong></div>
          <div class="row-between"><span class="muted">Жиры</span><strong>${user.dailyFats} г</strong></div>
          <div class="row-between"><span class="muted">Углеводы</span><strong>${user.dailyCarbs} г</strong></div>
        </div>
      </div>
      <button class="btn btn-primary" data-accept-plan="1">Принять и начать</button>
    </section>
  `;
}

function renderHome() {
  const user = appState.userData;
  const tip = getDailyTip();
  const remainingCalories = Math.max(0, user.dailyCalories - user.eatenCalories);
  const caloriePercentage = clamp((user.eatenCalories / user.dailyCalories) * 100, 0, 100);
  const waterGlasses = Math.floor(user.waterIntake / 250);

  return `
    <section class="screen stack-lg">
      <div class="row-between">
        <div>
          <div style="display:flex; flex-direction:column; gap:2px;">
            <span style="font-size:18px; font-weight:700;">EathWM</span>
            <span id="plan-badge" style="font-size:11px; font-weight:600; color:#4ade80; letter-spacing:0.5px; text-transform:uppercase;">${user.premium ? 'PREMIUM ✨' : 'FREE PLAN'}</span>
          </div>
          <h1 class="title" style="margin-top:8px; font-size:20px;">Привет, ${escapeHtml(user.nickname)}</h1>
        </div>
        <div class="header-actions">
          <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
          <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
          <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
        </div>
      </div>

      <div class="card panel" style="border-top:none; padding:10px; margin-top:8px;">
        <div style="display:flex; align-items:flex-start; gap:12px;">
          <span style="font-size:20px;">💡</span>
          <div>
            <div style="font-size:10px; font-weight:700; color:#4ade80; letter-spacing:1px; margin-bottom:4px;">СОВЕТ ДНЯ</div>
            <div id="tip-text" style="font-size:14px; color:#e8edf5; line-height:1.4;">${tip}</div>
          </div>
        </div>
      </div>
      
      <div class="energy-card" data-open-meal-details>
        <div class="energy-header">
          <span class="energy-title">Энергия</span>
          <div class="energy-circle-wrapper">
            <svg class="energy-circle-svg" width="64" height="64" viewBox="0 0 64 64">
              <circle class="energy-circle-bg" cx="32" cy="32" r="28" stroke-width="6" fill="none"/>
              <circle class="energy-circle-progress" cx="32" cy="32" r="28" stroke-width="6" fill="none"
                style="stroke-dasharray: ${2 * Math.PI * 28}; stroke-dashoffset: ${2 * Math.PI * 28 * (1 - Math.min(caloriePercentage, 100) / 100)};"
                transform="rotate(-90 32 32)"/>
            </svg>
            <div class="energy-circle-content">
              <div class="energy-circle-percent">${Math.round(caloriePercentage)}%</div>
              <div class="energy-circle-label">сегодня</div>
            </div>
          </div>
        </div>

        <div class="streak-badge" data-open-streak-modal="1" style="cursor:pointer;">
          🔥 <span id="streak-days">${user.streakDays || 0}</span> ДНЕЙ
        </div>

        <div class="calories-big">
          <span id="calories-left">${Math.max(0, remainingCalories)}</span>
          <span class="calories-unit">ккал осталось</span>
        </div>

        <div class="calories-progress-mini">
          <div class="calories-progress-bar">
            <div class="calories-progress-fill" style="width: ${Math.min(caloriePercentage, 100)}%"></div>
          </div>
          <div class="calories-progress-label">${Math.round(caloriePercentage)}%</div>
        </div>

        <div class="macros-list">
          <div class="macro-row">
            <span class="macro-label">БЕЛКИ</span>
            <div class="macro-bar">
              <div id="protein-bar" class="macro-fill protein" style="width:${clamp(user.eatenProtein / user.dailyProtein * 100, 0, 100)}%"></div>
            </div>
            <span id="protein-val">${user.eatenProtein}г</span>
          </div>
          <div class="macro-row">
            <span class="macro-label">ЖИРЫ</span>
            <div class="macro-bar">
              <div id="fats-bar" class="macro-fill fats" style="width:${clamp(user.eatenFats / user.dailyFats * 100, 0, 100)}%"></div>
            </div>
            <span id="fats-val">${user.eatenFats}г</span>
          </div>
          <div class="macro-row">
            <span class="macro-label">УГЛЕВОДЫ</span>
            <div class="macro-bar">
              <div id="carbs-bar" class="macro-fill carbs" style="width:${clamp(user.eatenCarbs / user.dailyCarbs * 100, 0, 100)}%"></div>
            </div>
            <span id="carbs-val">${user.eatenCarbs}г</span>
          </div>
        </div>
      </div>

      <div class="water-card">
        <div class="water-header">
          <div>
            <div class="water-title">Водный баланс</div>
            <div class="water-subtitle">STAY HYDRATED</div>
          </div>
          <div class="water-amount">
            <span id="water-ml">${user.waterIntake || 0}</span>
            <span class="water-unit">мл</span>
          </div>
        </div>
        
        <div class="water-drops" id="water-drops">
          ${renderWaterDropsHTML(user.waterIntake || 0)}
        </div>
      </div>

      <div class="eaten-section">
        <div class="eaten-header">
          <span class="eaten-title">Съедено сегодня</span>
          <button class="calendar-btn" data-open-journal>📅</button>
        </div>

        <div id="eaten-list">
          ${renderEatenListHTML(user.meals || [])}
        </div>
      </div>

      <div style="display:flex; justify-content:center;">
        <button class="btn btn-primary btn-add-food" data-open-manual>Добавить еду</button>
      </div>
    </section>
  `;
}

function renderWaterDropsHTML(waterMl) {
  const filled = Math.min(8, Math.floor(waterMl / 250));
  let html = '';
  for (let i = 0; i < 8; i++) {
    html += `<span class="water-drop${i < filled ? ' filled' : ''}" data-drop="${i + 1}">💧</span>`;
  }
  return html;
}

function renderEatenListHTML(meals) {
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(m => m.timestamp.startsWith(today));

  if (todayMeals.length === 0) {
    return `
      <div class="empty-plate" onclick="openManualInput()">
        <div class="plate-icon">🍽️</div>
        <div class="empty-title">Тарелка пуста</div>
        <div class="empty-sub">Покормите ИИ, чтобы он посчитал вам калории</div>
      </div>`;
  }

  return todayMeals.map((m, idx) => {
    const nutriScore = m.nutri_score;
    const scoreDisplay = nutriScore ? `
      <div class="nutri-score-badge" title="${nutriScore.reasons?.join(', ') || 'Сбалансированный продукт'}">
        ${nutriScore.health_icon || '💚'} ${nutriScore.score || 8}/10
      </div>
    ` : '';

    return `
      <div class="meal-card" data-open-meal-card="${idx}" data-meal-date="${today}" style="cursor:pointer;">
        <div style="display:flex; align-items:center; gap:10px; flex:1;">
          <div style="font-size:32px;">${getMealEmoji(m.name)}</div>
          <div>
            <div class="meal-name">${escapeHtml(m.name)}</div>
            <div class="meal-meta">${escapeHtml(m.category)} · Б:${m.protein}г Ж:${m.fats}г У:${m.carbs}г</div>
            ${scoreDisplay}
          </div>
        </div>
        <div class="meal-kcal">${m.calories} ккал</div>
      </div>
    `;
  }).join('');
}

function getMealEmoji(name) {
  const n = name.toLowerCase();
  if (n.includes('сыр')) return '🧀';
  if (n.includes('куриц') || n.includes('мяс')) return '🍗';
  if (n.includes('рыб')) return '🐟';
  if (n.includes('яич') || n.includes('омлет')) return '🍳';
  if (n.includes('суп') || n.includes('борщ')) return '🍲';
  if (n.includes('салат')) return '🥗';
  if (n.includes('каш') || n.includes('овсян') || n.includes('рис')) return '🍚';
  if (n.includes('творог')) return '🥛';
  if (n.includes('фрукт') || n.includes('яблок') || n.includes('банан')) return '🍎';
  if (n.includes('хлеб')) return '🍞';
  if (n.includes('кофе') || n.includes('чай')) return '☕';
  return '🍽️';
}

function openManualInput() {
  appState.manualModalOpen = true;
  render();
}

// Делаем функцию глобальной для onclick из HTML
window.openManualInput = openManualInput;

// Функции для изменения порции AI-блюда
function incrementAiQuantity() {
  window.__aiQuantity = Math.min(10, (window.__aiQuantity || 1) + 1);
  appState.kitchen.aiQuantity = window.__aiQuantity;
  if (appState.aiParseResult) {
    render();
  } else {
    updateAiQuantityDisplay();
  }
}

function decrementAiQuantity() {
  window.__aiQuantity = Math.max(1, (window.__aiQuantity || 1) - 1);
  appState.kitchen.aiQuantity = window.__aiQuantity;
  if (appState.aiParseResult) {
    render();
  } else {
    updateAiQuantityDisplay();
  }
}

// Обновление отображения порции и КБЖУ без полного ререндера
function updateAiQuantityDisplay() {
  const qty = appState.kitchen.aiQuantity || 1;
  const aiResult = appState.kitchen.aiResult;
  if (!aiResult) return;

  // Обновляем текст количества
  const qtyDisplay = document.querySelector('.ai-quantity-display');
  if (qtyDisplay) {
    qtyDisplay.textContent = qty + 'x';
  }

  // Обновляем КБЖУ с учётом порции
  const kcalEl = document.querySelector('.ai-kcal-value');
  const proteinEl = document.querySelector('.ai-protein-value');
  const fatsEl = document.querySelector('.ai-fats-value');
  const carbsEl = document.querySelector('.ai-carbs-value');
  const nutriScoreEl = document.querySelector('.ai-nutri-score');

  if (kcalEl) kcalEl.textContent = Math.round(aiResult.calories * qty) + ' ккал';
  if (proteinEl) proteinEl.textContent = round1(aiResult.protein * qty) + 'г';
  if (fatsEl) fatsEl.textContent = round1(aiResult.fats * qty) + 'г';
  if (carbsEl) carbsEl.textContent = round1(aiResult.carbs * qty) + 'г';

  // Обновляем Nutri-Score
  if (nutriScoreEl) {
    const score = calculateNutriScore(
      Math.round(aiResult.calories * qty),
      round1(aiResult.protein * qty),
      round1(aiResult.fats * qty),
      round1(aiResult.carbs * qty),
      appState.userData?.goal || 'maintain'
    );
    nutriScoreEl.innerHTML = `
      <div style="font-size:28px; font-weight:800; color:#4ade80; margin-bottom:6px;">
        ${score.health_icon} ${score.score}/10
      </div>
      <div style="font-size:12px; color:#8a95a8;">Рейтинг полезности ${score.grade}</div>
    `;
  }
}

// Делаем функции глобальными для onclick из HTML
window.incrementAiQuantity = incrementAiQuantity;
window.decrementAiQuantity = decrementAiQuantity;

function renderAiResultCard(result) {
  const qty = appState.kitchen?.aiQuantity || 1;
  const totalCalories = Math.round((result.calories || 0) * qty);
  const totalProtein = round1((result.protein || 0) * qty);
  const totalFats = round1((result.fats || 0) * qty);
  const totalCarbs = round1((result.carbs || 0) * qty);
  
  // Рассчитываем Nutri-Score
  const score = calculateNutriScore(
    totalCalories,
    totalProtein,
    totalFats,
    totalCarbs,
    appState.userData?.goal || 'maintain'
  );
  
  return `
    <div class="ai-result-card" style="background:#1e2737; border:1px solid #2a3d5e; border-radius:16px; padding:16px; margin-top:16px;">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
        <div style="font-size:40px;">${result.emoji || '🍽️'}</div>
        <div style="flex:1;">
          <div style="font-size:16px; font-weight:700; color:#e8edf5;">${escapeHtml(result.name)}</div>
          <div style="font-size:13px; color:#8a95a8;">${totalCalories} ккал</div>
        </div>
        <div class="ai-nutri-score" style="text-align:center;">
          <div style="font-size:24px; font-weight:800; color:#4ade80;">${score.health_icon} ${score.score}/10</div>
          <div style="font-size:11px; color:#8a95a8;">${score.grade}</div>
        </div>
      </div>
      
      <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; margin-bottom:12px;">
        <div style="background:#0d1525; border-radius:10px; padding:10px 8px; text-align:center;">
          <div style="font-size:20px; font-weight:700; color:#60a5fa;">${totalProtein}г</div>
          <div style="font-size:11px; color:#8a95a8;">БЕЛКИ</div>
        </div>
        <div style="background:#0d1525; border-radius:10px; padding:10px 8px; text-align:center;">
          <div style="font-size:20px; font-weight:700; color:#fbbf24;">${totalFats}г</div>
          <div style="font-size:11px; color:#8a95a8;">ЖИРЫ</div>
        </div>
        <div style="background:#0d1525; border-radius:10px; padding:10px 8px; text-align:center;">
          <div style="font-size:20px; font-weight:700; color:#f97316;">${totalCarbs}г</div>
          <div style="font-size:11px; color:#8a95a8;">УГЛЕВОДЫ</div>
        </div>
        <div style="background:#0d1525; border-radius:10px; padding:10px 8px; text-align:center;">
          <div style="font-size:20px; font-weight:700; color:#4ade80;">${totalCalories}</div>
          <div style="font-size:11px; color:#8a95a8;">ККАЛ</div>
        </div>
      </div>
      
      <div style="display:flex; align-items:center; gap:8px;">
        <button class="ai-qty-btn" onclick="window.decrementAiQuantity()">−</button>
        <span style="color:#e8edf5; font-size:16px; font-weight:700; min-width:30px; text-align:center;">×${qty}</span>
        <button class="ai-qty-btn" onclick="window.incrementAiQuantity()">+</button>
        <button class="btn-add-result" data-add-result="1" style="flex:1; background:#4ade80; color:#0d1525; border:none; border-radius:12px; padding:14px; font-size:14px; font-weight:700; cursor:pointer;">✓ Добавить в дневник</button>
      </div>
    </div>
  `;
}

function renderManualInputModal() {
  if (!appState.manualModalOpen) return '';

  const result = appState.aiParseResult;
  const resultHTML = result ? renderAiResultCard(result) : '';

  return `
    <div id="manual-input-modal" class="manual-modal" data-manual-modal>
      <div class="manual-modal-header">
        <button class="manual-back-btn" data-close-manual="1">←</button>
        <span class="manual-title">Ручной ввод</span>
        <div style="width:36px;"></div>
      </div>

      <div class="manual-modal-content">
        <div class="manual-card">
          <label class="manual-label">ЧТО ВЫ СЪЕЛИ?</label>
          <div class="textarea-wrapper">
            <textarea id="meal-text-input" class="meal-textarea" placeholder="Например: Овсянка с мёдом и капучино…" onclick="event.stopPropagation()" oninput="event.stopPropagation(); window.__mealText=this.value"></textarea>
            <button class="mic-btn" data-mic="1">🎤</button>
          </div>
        </div>

        <button class="btn-calculate" data-calculate="1" ${!appState.userData?.premium ? 'disabled title="Требуется Premium"' : ''}>
          <span id="calculate-text">${appState.userData?.premium ? 'РАССЧИТАТЬ' : '🔒 PREMIUM'}</span>
        </button>

        <div class="ai-hint">ИИ ОПРЕДЕЛИЛ ВЕС И КБЖУ АВТОМАТИЧЕСКИ</div>

        ${resultHTML}
      </div>
    </div>
  `;
}

function renderMacroRow(label, eaten, total, color) {
  const width = clamp((eaten / total) * 100, 0, 100);
  return `
    <div class="stack" style="gap:6px;">
      <div class="row-between tiny">
        <span class="muted">${label}</span>
        <span>${round1(eaten)} / ${round1(total)} г</span>
      </div>
      <div class="progress macro-bar"><span style="width:${width}%; background:${color};"></span></div>
    </div>
  `;
}

async function handleAddAiResult() {
  // Поддерживаем оба источника: фото-анализ (kitchen.aiResult) и ручной ввод (aiParseResult)
  const isPhotoResult = appState.kitchen.aiResult && !appState.kitchen.aiResult._fromParse;
  const result = appState.kitchen.aiResult || appState.aiParseResult;
  if (!result || !appState.userData) return;

  try {
    const quantity = (isPhotoResult ? (appState.kitchen.aiQuantity || 1) : (window.__aiQuantity || 1));
    
    // Определяем категорию
    const mealType = result.category || appState.kitchen.category || (() => {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 11) return 'breakfast';
      if (hour >= 11 && hour < 16) return 'lunch';
      if (hour >= 16 && hour < 22) return 'dinner';
      return 'snack';
    })();

    console.log('[ai-result] Отправляем в дневник:', JSON.stringify({
      name: result.name,
      calories: result.calories,
      protein: result.protein,
      fats: result.fats,
      carbs: result.carbs,
      mealType,
      quantity
    }, null, 2));

    const user = await apiJson("/api/meals/ai", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        name: result.name,
        calories: result.calories,
        protein: result.protein,
        fats: result.fats,
        carbs: result.carbs,
        meal_type: mealType,
        quantity: quantity,
      }),
    });

    console.log('[ai-result] Ответ от API /api/meals/ai:', JSON.stringify(user, null, 2));

    syncUserState(user);

    // Сбрасываем состояние и закрываем модалку
    appState.smartKitchenModalOpen = false;
    appState.aiParseResult = null;
    window.__aiQuantity = 1;
    if (isPhotoResult) {
      appState.kitchen = {
        step: 0,
        category: "lunch",
        query: "",
        selectedFoodId: null,
        quantity: 1,
        aiQuantity: 1,
        imagePreview: null,
        imageFile: null,
        aiAnalyzing: false,
        aiResult: null
      };
    }

    appState.screen = "home";
    notify("✅ Блюдо добавлено в дневник!");
    render();

  } catch (error) {
    console.error('[ai-result] Ошибка добавления:', error);
    notify("Не удалось добавить блюдо");
  }
}

// Функции для работы с фото
async function handleOpenCamera() {
  console.log('[camera] handleOpenCamera ВЫЗВАНА');

  // Пробуем использовать WebRTC для прямого доступа к камере
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      console.log('[camera] Пробуем WebRTC...');

      // Запрашиваем доступ к задней камере
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });

      console.log('[camera] Камера открыта через WebRTC');

      // Сохраняем stream в appState
      appState.kitchen.cameraStream = stream;
      appState.kitchen.cameraMode = true;
      appState.kitchen.step = 0;
      appState.smartKitchenModalOpen = true; // Открываем модалку

      // Рендерим UI с превью
      render();

      return;
    } catch (error) {
      console.log('[camera] WebRTC не сработал:', error.message);
      // Fallback на input
    }
  }

  // Fallback: используем input file
  console.log('[camera] Используем input file (fallback)');
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';

  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('[camera] Фото получено:', file.name, file.size, 'bytes');
      handleImageFile(file);
    } else {
      console.log('[camera] Отмена');
    }
    document.body.removeChild(input);
  };

  document.body.appendChild(input);
  input.click();
}

async function handleOpenGallery() {
  console.log('[gallery] handleOpenGallery ВЫЗВАНА');

  const input = document.getElementById('gallery-input');
  console.log('[gallery] gallery-input:', input);
  console.log('[gallery] gallery-input.capture:', input?.getAttribute('capture'));

  if (!input) {
    console.error('[gallery] gallery-input не найден!');
    return;
  }

  // Очищаем предыдущий выбор
  input.value = '';

  input.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('[gallery] Файл получен:', file.name, file.size, 'bytes');
      handleImageFile(file);
    } else {
      console.log('[gallery] Отмена');
    }
    input.onchange = null;
  };

  console.log('[gallery] Вызываю input.click()...');
  input.click();
}

async function handleCapturePhoto() {
  try {
    if (!appState.kitchen.cameraStream) {
      console.error('[camera] Нет активного потока камеры');
      return;
    }

    console.log('[camera] Захват фото с камеры');

    const video = document.getElementById('camera-video');

    if (!video) {
      console.error('[camera] Видео элемент не найден');
      return;
    }

    console.log('[camera] Video элемент найден, srcObject:', !!video.srcObject);
    console.log('[camera] Video размеры:', video.videoWidth, 'x', video.videoHeight);
    console.log('[camera] Video readyState:', video.readyState);
    console.log('[camera] cameraReady:', appState.kitchen.cameraReady);

    // Проверяем что камера готова
    if (!appState.kitchen.cameraReady) {
      notify('Подождите пока камера загрузится');
      return;
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      notify('Камера еще загружается, попробуйте через секунду');
      return;
    }

    console.log('[camera] Захват:', video.videoWidth, 'x', video.videoHeight);

    // Создаем canvas для захвата
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    // Конвертируем в blob
    canvas.toBlob(async (blob) => {
      if (blob && blob.size > 0) {
        console.log('[camera] Фото создано:', blob.size, 'байт');

        // Останавливаем камеру
        if (appState.kitchen.cameraStream) {
          appState.kitchen.cameraStream.getTracks().forEach(track => track.stop());
          appState.kitchen.cameraStream = null;
          appState.kitchen.cameraMode = false;
          appState.kitchen.cameraReady = false;
        }

        // Создаем файл из blob
        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
        handleImageFile(file);
      } else {
        console.error('[camera] Пустое фото');
        notify('Ошибка: попробуйте еще раз');
      }
    }, 'image/jpeg', 0.9);

  } catch (error) {
    console.error('[camera] Ошибка захвата:', error);
    notify('Не удалось захватить фото');
  }
}

async function handleCancelCamera() {
  try {
    console.log('[camera] Отмена камеры');

    // Останавливаем камеру
    if (appState.kitchen.cameraStream) {
      appState.kitchen.cameraStream.getTracks().forEach(track => track.stop());
      appState.kitchen.cameraStream = null;
    }

    // Возвращаем на шаг 0
    appState.kitchen.cameraMode = false;
    appState.kitchen.step = 0;
    render();
  } catch (error) {
    console.error('[camera] Ошибка отмены:', error);
  }
}

// Тестовая база AI-распознавания для фото
const AI_FOOD_DATABASE = [
  { name: "Овсянка с ягодами", calories: 320, protein: 12, fats: 8, carbs: 52, weight_g: 250 },
  { name: "Куриная грудка с рисом", calories: 450, protein: 42, fats: 10, carbs: 55, weight_g: 350 },
  { name: "Салат Цезарь", calories: 380, protein: 28, fats: 22, carbs: 18, weight_g: 280 },
  { name: "Борщ с мясом", calories: 280, protein: 18, fats: 14, carbs: 24, weight_g: 400 },
  { name: "Омлет с овощами", calories: 250, protein: 16, fats: 18, carbs: 6, weight_g: 200 },
  { name: "Паста Карбонара", calories: 520, protein: 22, fats: 28, carbs: 48, weight_g: 320 },
  { name: "Греческий салат", calories: 220, protein: 8, fats: 16, carbs: 12, weight_g: 250 },
  { name: "Лосось на гриле", calories: 410, protein: 38, fats: 24, carbs: 8, weight_g: 280 },
  { name: "Творог с фруктами", calories: 280, protein: 22, fats: 10, carbs: 28, weight_g: 220 },
  { name: "Бургер домашний", calories: 580, protein: 32, fats: 28, carbs: 52, weight_g: 350 },
  { name: "Яблоко", calories: 95, protein: 0.5, fats: 0.3, carbs: 25, weight_g: 180 },
  { name: "Банан", calories: 105, protein: 1.3, fats: 0.3, carbs: 27, weight_g: 120 },
  { name: "Кофе латте", calories: 120, protein: 6, fats: 4, carbs: 14, weight_g: 250 },
  { name: "Сэндвич с ветчиной", calories: 340, protein: 18, fats: 14, carbs: 38, weight_g: 180 },
  { name: "Йогурт с гранолой", calories: 290, protein: 12, fats: 10, carbs: 42, weight_g: 200 },
];

async function handleImageFile(file) {
  try {
    console.log('[image] Обработка файла:', file.name);

    // Сжимаем изображение перед отправкой, но бережём детали блюда
    compressImage(file, 1280, 0.9, (compressedBase64) => {
      // Создаем превью
      const reader = new FileReader();
      reader.onload = (e) => {
        appState.kitchen.imagePreview = e.target.result;
        appState.kitchen.imageFile = file;
        appState.kitchen.step = 1;
        appState.kitchen.aiAnalyzing = true;

        // Открываем Smart Kitchen модалку для показа результата
        appState.smartKitchenModalOpen = true;

        render();

        // Отправляем сжатое изображение на AI анализ
        analyzeFoodImage(compressedBase64);
      };
      reader.readAsDataURL(file);
    });

  } catch (error) {
    console.error('[image] Ошибка обработки:', error);
    notify('Не удалось обработать фото');
  }
}

function compressImage(file, maxDimension, quality, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      const largestSide = Math.max(width, height);
      if (largestSide > maxDimension) {
        const scale = maxDimension / largestSide;
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }
      ctx.drawImage(img, 0, 0, width, height);

      // Получаем сжатый base64
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      callback(compressedBase64);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function analyzeFoodImage(imageDataUrl) {
  try {
    console.log('[ai-image] Отправка на анализ...');

    // Извлекаем base64 из data URL (удаляем префикс data:image/jpeg;base64,)
    const base64Image = imageDataUrl.split(',')[1];

    const identity = getClientIdentity();
    const result = await apiJson('/api/ai/analyze-image', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        image_base64: base64Image,
      }),
    });

    console.log('[ai-image] Результат анализа:', result);

    // Проверка на требование premium
    if (result.premium_required) {
      console.log('[ai-image] Блокировка: требуется Premium');
      appState.kitchen.aiAnalyzing = false;
      showNotification('🔒 Распознавание еды по фото доступно только Premium пользователям', 'warning');
      render();
      return;
    }

    if (result.rate_limited) {
      // Rate limit - специальное предупреждение
      appState.kitchen.aiResult = {
        id: 'ai-fallback-' + Date.now(),
        name: result.name || 'Блюдо из фото',
        calories: result.calories || 300,
        protein: result.protein || 20.0,
        fats: result.fats || 12.0,
        carbs: result.carbs || 25.0,
        weight_g: result.weight_g || 200,
        category: appState.kitchen.category || 'lunch',
      };
      showRateLimitWarning();
    } else if (result.error && !result.fallback) {
      // Ошибка AI, используем fallback данные
      appState.kitchen.aiResult = {
        id: 'ai-fallback-' + Date.now(),
        name: 'Блюдо из фото',
        calories: 300,
        protein: 20.0,
        fats: 12.0,
        carbs: 30.0,
        weight_g: 250,
        category: appState.kitchen.category || 'lunch',
      };
      notify('AI анализ недоступен, использованы данные по умолчанию');
    } else {
      // Успешный анализ
      appState.kitchen.aiResult = {
        id: 'ai-photo-' + Date.now(),
        name: result.name || 'Блюдо из фото',
        calories: result.calories || 300,
        protein: result.protein || 20,
        fats: result.fats || 12,
        carbs: result.carbs || 30,
        weight_g: result.weight_g || 250,
        category: result.category || appState.kitchen.category || 'lunch',
      };
      notify('Блюдо распознано!');
    }

    appState.kitchen.aiAnalyzing = false;
    render();

  } catch (error) {
    console.error('[ai-image] Ошибка анализа:', error);
    appState.kitchen.aiAnalyzing = false;

    // Проверяем на premium_required в тексте ошибки
    if (error.message && error.message.includes('premium_required')) {
      showNotification('🔒 Распознавание еды по фото доступно только Premium пользователям', 'warning');
      render();
      return;
    }

    // Используем fallback данные при ошибке
    appState.kitchen.aiResult = {
      id: 'ai-error-' + Date.now(),
      name: 'Блюдо из фото',
      calories: 300,
      protein: 20.0,
      fats: 12.0,
      carbs: 30.0,
      weight_g: 250,
      category: appState.kitchen.category || 'lunch',
    };
    notify('Ошибка анализа фото, использованы данные по умолчанию');
    render();
  }
}

function renderSmartKitchen() {
  console.log('[renderSmartKitchen] ===== НАЧАЛО РЕНДЕРА SMART KITCHEN =====');
  console.log('[renderSmartKitchen] appState:', appState);
  console.log('[renderSmartKitchen] appState.kitchen:', appState.kitchen);
  
  const kitchen = appState.kitchen || {};
  const step = kitchen.step || 0;
  const category = kitchen.category || "lunch";
  const query = kitchen.query || "";
  const selectedFoodId = kitchen.selectedFoodId || null;
  const quantity = kitchen.quantity || 1;
  
  console.log('[renderSmartKitchen] Текущий шаг:', step, 'Категория:', category);
  console.log('[renderSmartKitchen] kitchen.cameraMode:', kitchen.cameraMode);
  console.log('[renderSmartKitchen] kitchen.imagePreview:', !!kitchen.imagePreview);
  
  if (step === 2) {
    console.log('[renderSmartKitchen] ===== РЕНДЕР ШАГА 2 =====');
  }
  const foods = appState.foods.length ? appState.foods : Object.values(FOOD_DATABASE);
  const normalizedQuery = query.trim().toLowerCase();
  const searchResults = normalizedQuery ? foods.filter((food) => food.name.toLowerCase().includes(normalizedQuery)) : foods.slice(0, 6);
  const selected = foods.find((item) => item.id === selectedFoodId) || null;
  
  console.log('[renderSmartKitchen] Данные для рендера:', {
    step,
    category,
    query,
    selectedFoodId,
    foodsCount: foods.length,
    searchResultsCount: searchResults.length,
    selected: !!selected
  });
  
  const html = `
    <section class="screen stack-lg">
      <div>
        <div class="pill">👨‍🍳 Smart Kitchen</div>
        <h1 class="title" style="margin-top:12px;">Добавить еду</h1>
        <p class="subtitle">Фото-поток оставлен как UI-заготовка под будущую интеграцию, ручной ввод уже работает полностью.</p>
      </div>
      ${step === 0 ? `
        <div class="grid-2">
          <button class="card panel" data-open-camera>
            <div style="font-size: 40px;">📸</div>
            <div style="font-weight:700; margin-top: 10px;">Снять фото</div>
            <div class="tiny muted">Открыть камеру</div>
          </button>
          <button class="card panel" data-open-gallery>
            <div style="font-size: 40px;">🖼</div>
            <div style="font-weight:700; margin-top: 10px;">Из галереи</div>
            <div class="tiny muted">Выбрать из галереи</div>
          </button>
          <button class="card panel hero-card" style="grid-column:1 / -1;" data-kitchen-step="2">
            <div style="font-size: 40px;">⌨</div>
            <div style="font-weight:700; margin-top: 10px;">Ручной ввод</div>
            <div style="tiny muted">Поиск по встроенной базе продуктов</div>
          </button>
        </div>` : ""}
      ${step === 1 ? `
        <div class="card panel stack">
          ${kitchen.imagePreview ? `
            <div style="text-align:center;">
              <img src="${kitchen.imagePreview}" style="max-width:200px; max-height:200px; border-radius:12px; margin-bottom:16px;" />
              ${kitchen.aiAnalyzing ? `
                <div style="font-weight:700; margin-bottom:6px;">🤖 Анализирую фото...</div>
                <div class="subtitle">ИИ определяет калории и состав блюда</div>
              ` : kitchen.aiResult ? `
                <div style="font-weight:700; margin-bottom:6px;">✅ Анализ завершен!</div>
                <div style="background:var(--bg-card); padding:16px; border-radius:12px; margin:12px 0;">
                  <div style="font-weight:700; font-size:18px; margin-bottom:12px;">${escapeHtml(kitchen.aiResult.name)}</div>
                  <div style="margin-bottom:16px;">
                    <div style="font-size:13px; color:#8a95a8; margin-bottom:8px;">ПОРЦИЯ</div>
                    <div style="display:flex; align-items:center; gap:12px; justify-content:center;">
                      <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="decrementAiQuantity()">−</button>
                      <div class="ai-quantity-display" style="font-size:20px; font-weight:700; min-width:80px; text-align:center;">${kitchen.aiQuantity || 1}x</div>
                      <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="incrementAiQuantity()">+</button>
                    </div>
                    <div style="font-size:11px; color:#8a95a8; margin-top:6px;">1 порция = ${kitchen.aiResult.calories} ккал</div>
                  </div>
                  <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                    <div style="background:rgba(255,107,50,0.15); padding:10px; border-radius:10px; text-align:center;">
                      <div style="font-size:20px;">🔥</div>
                      <div class="ai-kcal-value" style="font-weight:700; font-size:14px;">${Math.round(kitchen.aiResult.calories * (kitchen.aiQuantity || 1))} ккал</div>
                    </div>
                    <div style="background:rgba(255,82,82,0.15); padding:10px; border-radius:10px; text-align:center;">
                      <div style="font-size:20px;">🥩</div>
                      <div class="ai-protein-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.protein * (kitchen.aiQuantity || 1))}г</div>
                    </div>
                    <div style="background:rgba(255,214,10,0.15); padding:10px; border-radius:10px; text-align:center;">
                      <div style="font-size:20px;">🧈</div>
                      <div class="ai-fats-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.fats * (kitchen.aiQuantity || 1))}г</div>
                    </div>
                    <div style="background:rgba(52,199,89,0.15); padding:10px; border-radius:10px; text-align:center;">
                      <div style="font-size:20px;">🍞</div>
                      <div class="ai-carbs-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.carbs * (kitchen.aiQuantity || 1))}г</div>
                    </div>
                  </div>
                  <div class="ai-nutri-score" style="background:rgba(74,222,128,0.1); padding:14px; border-radius:12px; border:1px solid rgba(74,222,128,0.3);">
                    ${(() => {
                      const qty = kitchen.aiQuantity || 1;
                      const score = calculateNutriScore(
                        Math.round(kitchen.aiResult.calories * qty),
                        round1(kitchen.aiResult.protein * qty),
                        round1(kitchen.aiResult.fats * qty),
                        round1(kitchen.aiResult.carbs * qty),
                        appState.userData?.goal || 'maintain'
                      );
                      return `
                        <div style="font-size:28px; font-weight:800; color:#4ade80; margin-bottom:6px;">
                          ${score.health_icon} ${score.score}/10
                        </div>
                        <div style="font-size:12px; color:#8a95a8;">Рейтинг полезности ${score.grade}</div>
                      `;
                    })()}
                  </div>
                </div>
                <div class="split">
                  <button class="btn btn-secondary" data-kitchen-step="0">Другое фото</button>
                  <button class="btn btn-primary" data-add-ai-result>Добавить в дневник</button>
                </div>
              ` : ''}
            </div>
          ` : `
            <div style="font-size: 56px; text-align:center;">📱</div>
            <div style="text-align:center;">
              <div style="font-weight:700; margin-bottom:6px;">Выберите способ добавления фото</div>
              <div class="subtitle">Сделайте фото или выберите из галереи</div>
            </div>
          `}
          <button class="btn btn-secondary" data-kitchen-step="0">Назад</button>
        </div>` : ""}
      ${step === 2 ? `
        <div class="stack">
          <div class="card panel stack">
            <label class="manual-label">ЧТО ВЫ СЪЕЛИ?</label>
            <div class="textarea-wrapper">
              <textarea id="meal-text-input" class="meal-textarea" placeholder="Например: Овсянка с мёдом и капучино…"></textarea>
              <button class="mic-btn" data-mic="1">🎤</button>
            </div>
          </div>

          <button class="btn btn-calculate" data-calculate="1" ${!appState.userData?.premium ? 'disabled title="Требуется Premium"' : ''}>
            <span id="calculate-text">${appState.userData?.premium ? 'РАССЧИТАТЬ' : '🔒 PREMIUM'}</span>
          </button>

          <button class="btn btn-secondary" data-kitchen-step="0">Назад</button>
        </div>` : ""}
      ${step === 3 && selected ? `
        <div class="stack">
          <div class="card panel stack">
            <div style="font-size: 56px; text-align:center;">🍽</div>
            <div style="text-align:center;">
              <div style="font-weight:700; font-size: 22px;">${selected.name}</div>
              <div class="subtitle">Выбери количество и сразу добавь в дневник</div>
            </div>
          </div>
          <div class="card panel stack">
            <label for="food-quantity">Количество: <strong style="color:white">${quantity}x</strong></label>
            <input id="food-quantity" class="range" type="range" min="0.5" max="5" step="0.5" value="${quantity}" />
            <div class="row-between tiny">
              <span>0.5</span>
              <span>5</span>
            </div>
            <div style="text-align:center; margin-top:8px;">
              <div style="font-weight:700;">${selected.name}</div>
              <div class="pill">${selected.calories} ккал</div>
              <div style="margin-top:12px; display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
                <div class="pill" style="background:rgba(74,222,128,0.15); color:#4ade80;">🥩 ${round1(selected.protein * quantity)}г</div>
                <div class="pill" style="background:rgba(245,158,11,0.15); color:#f59e0b;">🧈 ${round1(selected.fats * quantity)}г</div>
                <div class="pill" style="background:rgba(59,130,246,0.15); color:#3b82f6;">🍞 ${round1(selected.carbs * quantity)}г</div>
              </div>
              <div id="nutri-score-preview" style="margin-top:16px; font-size:28px; font-weight:700;">
                ${(() => {
                  const score = calculateNutriScore(selected.calories, selected.protein, selected.fats, selected.carbs, appState.userData?.goal || 'maintain');
                  return `${score.health_icon} ${score.score}/10 <span style="font-size:14px; color:#8a95a8;">(${score.grade})</span>`;
                })()}
              </div>
              <div style="font-size:12px; color:#8a95a8; margin-top:8px;">Рейтинг полезности продукта</div>
            </div>
            <div class="split">
              <button class="btn btn-secondary" data-kitchen-step="2">Изменить</button>
              <button class="btn btn-primary" data-add-meal="1">Добавить</button>
            </div>
          </div>
        </div>` : ""}
    </section>
  `;
  
  if (step === 2) {
    console.log('[renderSmartKitchen] HTML шага 2:', html.substring(0, 200) + '...');
  }
  
  console.log('[renderSmartKitchen] Возвращаю HTML, длина:', html.length);
  return html;
}

function renderRecipes() {
  const activeTab = appState.recipesTab || 'recipes';

  if (activeTab === 'shopping') {
    return renderShoppingList();
  }

  return renderRecipesTab(activeTab);
}

function renderRecipesTab(activeTab) {
  const recipes = appState.recipes;
  const category = appState.recipeCategory;
  const selectedRecipe = recipes.find((recipe) => recipe.id == appState.selectedRecipeId) || null;
  console.log('[renderRecipesTab] recipes.length:', recipes.length, 'selectedRecipeId:', appState.selectedRecipeId, 'selectedRecipe:', selectedRecipe, 'recipesLoaded:', appState.recipesLoaded);
  const filteredRecipes = category ? recipes.filter((recipe) => recipe.category === category) : recipes;
  if (!appState.recipesLoaded) {
    console.log('[renderRecipesTab] Recipes not loaded yet');
    return `
      <section class="screen stack-lg">
        <div>
          <h1 class="title">Книга рецептов</h1>
          <p class="subtitle">Загружаю расширенную базу рецептов...</p>
        </div>
        <div class="card panel">Подготовка карточек с проверенными данными.</div>
      </section>
    `;
  }

  if (appState.recipesError) {
    console.log('[renderRecipesTab] Recipes error');
    return `
      <section class="screen stack-lg">
        <div>
          <h1 class="title">Книга рецептов</h1>
          <p class="subtitle">Не удалось загрузить recipes.json.</p>
        </div>
        <div class="card panel">Проверь, что файл src/recipes.json доступен через локальный сервер.</div>
      </section>
    `;
  }

  if (selectedRecipe) {
    console.log('[renderRecipesTab] Rendering selected recipe, selectedRecipe:', selectedRecipe, 'selectedRecipeId:', appState.selectedRecipeId);
    return `
      <section class="screen stack-lg">
        <button class="btn btn-secondary" data-close-recipe="1">Назад к списку</button>
        <div class="card panel stack">
          <div style="font-size: 64px; text-align:center;">${selectedRecipe.image}</div>
          <div style="text-align:center;">
            <h1 class="title" style="font-size:28px;">${selectedRecipe.name}</h1>
            <p class="subtitle">Порция на ${selectedRecipe.servings} человека</p>
            ${selectedRecipe.verified ? `<div class="pill" style="margin-top:10px;">${selectedRecipe.verifiedLevel}</div>` : ""}
          </div>
          <div class="grid-4">
            <div class="metric"><strong>${selectedRecipe.calories}</strong><span class="tiny muted">ккал</span></div>
            <div class="metric"><strong>${round1(selectedRecipe.protein)}</strong><span class="tiny muted">белки</span></div>
            <div class="metric"><strong>${round1(selectedRecipe.fats)}</strong><span class="tiny muted">жиры</span></div>
            <div class="metric"><strong>${round1(selectedRecipe.carbs)}</strong><span class="tiny muted">углеводы</span></div>
          </div>
          <div class="grid-2">
            <div class="metric"><strong>${selectedRecipe.portionWeight}</strong><span class="tiny muted">г порция</span></div>
            <div class="metric"><strong>${selectedRecipe.verifiedLevel}</strong><span class="tiny muted">проверка данных</span></div>
          </div>
          <div class="row-between tiny muted">
            <span>Подготовка: ${selectedRecipe.prepTime} мин</span>
            <span>Готовка: ${selectedRecipe.cookTime} мин</span>
            <span>${difficultyLabel(selectedRecipe.difficulty)}</span>
          </div>
        </div>
        <div class="card panel stack">
          <h2 style="margin:0;">Ингредиенты</h2>
          ${selectedRecipe.ingredients.map((ingredient) => `<div class="pill">${ingredient}</div>`).join("")}
        </div>
        <div class="card panel stack">
          <h2 style="margin:0;">Инструкция</h2>
          ${selectedRecipe.instructions
            .map(
              (instruction, index) => `
                <div class="row" style="align-items:flex-start; gap: 10px;">
                  <div class="pill">${index + 1}</div>
                  <div>${instruction}</div>
                </div>
              `,
            )
            .join("")}
        </div>
        <button class="btn btn-primary" data-favorite-recipe="${selectedRecipe.id}">Добавить в избранное</button>
      </section>
    `;
  }
  console.log('[renderRecipesTab] Rendering recipes list, filteredRecipes.length:', filteredRecipes.length);
  return `
    <section class="screen stack-lg">
      <div class="recipes-tabs-header">
        <button class="recipes-tab ${activeTab === 'recipes' ? 'active' : ''}" data-recipes-tab="recipes">👨‍🍳 РЕЦЕПТЫ</button>
        <button class="recipes-tab ${activeTab === 'shopping' ? 'active' : ''}" data-recipes-tab="shopping">🛒 СПИСОК ПОКУПОК</button>
      </div>
      
      <div class="smart-kitchen-banner" data-open-smart-kitchen="1">
        <div>
          <div style="font-size:20px; font-weight:800;">Smart Kitchen</div>
          <div style="font-size:11px; color:#8a95a8; letter-spacing:1px; margin-top:4px;">
            СОЗДАВАЙТЕ ШЕДЕВРЫ ИЗ ТОГО, ЧТО ЕСТЬ
          </div>
        </div>
      </div>
      
      <div>
        <h1 class="title">Книга рецептов</h1>
        <p class="subtitle">Подборка простых блюд под цель и дневную норму.</p>
      </div>
      <div class="chip-row">
        <button class="btn btn-chip chip ${category === null ? "active" : ""}" data-recipe-category="">Все</button>
        ${["breakfast", "lunch", "dinner", "snack"]
          .map(
            (item) => `
              <button class="btn btn-chip chip ${category === item ? "active" : ""}" data-recipe-category="${item}">
                ${mealCategoryLabel(item)}
              </button>
            `,
          )
          .join("")}
      </div>
      <div class="stack">
        ${filteredRecipes
          .map(
            (recipe) => `
              <button class="card recipe-item" data-open-recipe="${recipe.id}">
                <div class="food-emoji">${recipe.image}</div>
                <div style="text-align:left;">
                  <div style="font-weight:700;">${recipe.name}</div>
                  <div class="tiny muted">${recipe.calories} ккал • ${round1(recipe.protein)} г белка</div>
                  ${recipe.verified ? `<div class="tiny" style="color:#a9c9b3; margin-top:4px;">${recipe.verifiedLevel} • ${recipe.portionWeight} г</div>` : ""}
                </div>
                <div>${appState.userData?.favorites?.includes(recipe.id) ? "❤" : "🤍"}</div>
              </button>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderShoppingList() {
  const list = appState.shoppingList || [];

  // Группируем по категориям (простая эвристика)
  const categories = {};
  const categoryMap = {
    'молочн': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'молоко': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'сыр': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'кефир': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'творог': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'сметан': 'МОЛОЧНЫЕ ПРОДУКТЫ',
    'мясн': 'МЯСО И ПТИЦА',
    'куриц': 'МЯСО И ПТИЦА',
    'говядин': 'МЯСО И ПТИЦА',
    'свинин': 'МЯСО И ПТИЦА',
    'овощ': 'ОВОЩИ И ФРУКТЫ',
    'помидор': 'ОВОЩИ И ФРУКТЫ',
    'огурц': 'ОВОЩИ И ФРУКТЫ',
    'лук': 'ОВОЩИ И ФРУКТЫ',
    'чеснок': 'ОВОЩИ И ФРУКТЫ',
    'морков': 'ОВОЩИ И ФРУКТЫ',
    'яблок': 'ОВОЩИ И ФРУКТЫ',
    'банан': 'ОВОЩИ И ФРУКТЫ',
    'хлеб': 'ХЛЕБ И ВЫПЕЧКА',
    'булк': 'ХЛЕБ И ВЫПЕЧКА',
    'мука': 'ХЛЕБ И ВЫПЕЧКА',
    'яйц': 'ЯЙЦА И МАСЛО',
    'масл': 'ЯЙЦА И МАСЛО',
    'круп': 'КРУПЫ И МАКАРОНЫ',
    'рис': 'КРУПЫ И МАКАРОНЫ',
    'гречк': 'КРУПЫ И МАКАРОНЫ',
    'макарон': 'КРУПЫ И МАКАРОНЫ',
    'спагетт': 'КРУПЫ И МАКАРОНЫ',
    'сахар': 'СПЕЦИИ И ПРИПРАВЫ',
    'соль': 'СПЕЦИИ И ПРИПРАВЫ',
    'перец': 'СПЕЦИИ И ПРИПРАВЫ',
    'масл': 'СПЕЦИИ И ПРИПРАВЫ',
  };

  list.forEach(item => {
    const text = item.text.toLowerCase();
    let cat = 'ДРУГОЕ';
    for (const [key, value] of Object.entries(categoryMap)) {
      if (text.includes(key)) {
        cat = value;
        break;
      }
    }
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(item);
  });

  const catOrder = ['МОЛОЧНЫЕ ПРОДУКТЫ', 'МЯСО И ПТИЦА', 'ОВОЩИ И ФРУКТЫ', 'ХЛЕБ И ВЫПЕЧКА', 'ЯЙЦА И МАСЛО', 'КРУПЫ И МАКАРОНЫ', 'СПЕЦИИ И ПРИПРАВЫ', 'ДРУГОЕ'];

  return `
    <section class="screen shopping-screen">
      <div class="shopping-tabs">
        <button class="shopping-tab ${appState.recipesTab === 'recipes' ? '' : 'inactive'}" data-recipes-tab="recipes">
          <span class="shopping-tab-icon">👨‍🍳</span>
          <span>РЕЦЕПТЫ</span>
        </button>
        <button class="shopping-tab ${appState.recipesTab === 'shopping' ? 'active' : ''}" data-recipes-tab="shopping">
          <span class="shopping-tab-icon">🛒</span>
          <span>СПИСОК ПОКУПОК</span>
        </button>
      </div>

      ${appState.recipesTab === 'shopping' ? `
      <div class="shopping-main-header">
        <span class="shopping-main-title">Список покупок</span>
        <div class="shopping-main-actions">
          <button class="shopping-main-btn-send" data-send-shopping="1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
              <polyline points="16 6 12 2 8 6"/>
              <line x1="12" y1="2" x2="12" y2="15"/>
            </svg>
            ОТПРАВИТЬ
          </button>
          <button class="shopping-main-btn-delete" data-clear-shopping="1">УДАЛИТЬ</button>
        </div>
      </div>

      <div class="shopping-add-row">
        <input type="text" class="shopping-add-input" id="shopping-input" placeholder="Например: Молоко 2л…" />
        <button class="shopping-add-circle" data-add-shopping="1">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      ${list.length === 0 ? `
        <div class="shopping-empty-state">
          <div class="shopping-empty-icon">🛒</div>
          <div class="shopping-empty-title">Список пуст</div>
          <div class="shopping-empty-sub">Добавьте продукты которые нужно купить</div>
        </div>
      ` : `
        <div class="shopping-items-list">
          ${catOrder.filter(cat => categories[cat] && categories[cat].length > 0).map(cat => `
            <div class="shopping-category">
              <div class="shopping-category-title">${cat}</div>
              ${categories[cat].map(item => `
                <div class="shopping-item-row ${item.checked ? 'checked' : ''}">
                  <label class="shopping-checkbox-wrapper">
                    <input type="checkbox" class="shopping-real-checkbox" data-check-shopping="${item.id}" ${item.checked ? 'checked' : ''} />
                    <span class="shopping-custom-checkbox"></span>
                  </label>
                  <div class="shopping-item-content">
                    <span class="shopping-item-name">${escapeHtml(item.text)}</span>
                  </div>
                  <button class="shopping-item-delete" data-remove-shopping="${item.id}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                  </button>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
      `}
      ` : `
        <div style="padding: 20px 16px; color: #8a95a8; text-align: center;">
          Перейдите в раздел "РЕЦЕПТЫ" чтобы увидеть рецепты
        </div>
      `}
    </section>
  `;
}

function renderSmartKitchenModal() {
  if (!appState.smartKitchenModalOpen) {
    console.log('[smart-kitchen-modal] smartKitchenModalOpen = false, не рендерю');
    return '';
  }

  console.log('[smart-kitchen-modal] Рендерю, step:', appState.kitchen.step, 'aiResult:', !!appState.kitchen.aiResult, 'aiAnalyzing:', appState.kitchen.aiAnalyzing);

  const step = appState.kitchen.step;
  const kitchen = appState.kitchen || {};

  // Если камера активна - показываем превью камеры
  if (kitchen.cameraMode && kitchen.cameraStream) {
    return `
    <div class="smart-kitchen-modal">
      <div class="smart-kitchen-modal-header">
        <button class="smart-kitchen-back-btn" data-cancel-camera>←</button>
        <span class="smart-kitchen-modal-title">Камера</span>
        <div style="width:32px;"></div>
      </div>
      <div class="smart-kitchen-modal-content" style="text-align:center;">
        <video id="camera-video" autoplay playsinline muted style="width:100%; max-width:400px; border-radius:12px; margin-bottom:16px;"></video>
        <div style="margin-bottom:12px; color:#8a95a8; font-size:13px;">Наведите камеру на блюдо</div>
        <div class="split">
          <button class="btn btn-secondary" data-cancel-camera>Отмена</button>
          <button class="btn btn-primary" data-capture-photo>📸 Сфотографировать</button>
        </div>
      </div>
    </div>
  `;
  }

  // Шаг 0: Выбор метода добавления еды
  if (step === 0) {
    return `
    <div class="smart-kitchen-modal">
      <div class="smart-kitchen-modal-header">
        <button class="smart-kitchen-back-btn" data-close-smart-kitchen="1">←</button>
        <span class="smart-kitchen-modal-title">Добавить еду</span>
        <div style="width:32px;"></div>
      </div>
      <div class="smart-kitchen-modal-content">
        <div class="grid-2">
          <button class="card panel" data-open-camera>
            <div style="font-size: 40px;">📸</div>
            <div style="font-weight:700; margin-top: 10px;">Камера</div>
            <div class="tiny muted">Сфотографировать блюдо</div>
          </button>
          <button class="card panel" data-open-gallery>
            <div style="font-size: 40px;">🏔</div>
            <div style="font-weight:700; margin-top: 10px;">Галерея</div>
            <div class="tiny muted">Выбрать фото</div>
          </button>
          <button class="card panel hero-card" style="grid-column:1 / -1;" data-kitchen-step="2">
            <div style="font-size: 40px;">⌨</div>
            <div style="font-weight:700; margin-top: 10px;">Ручной ввод</div>
            <div class="tiny muted">Поиск по базе продуктов</div>
          </button>
        </div>
      </div>
    </div>
  `;
  }

  // Шаг 1: Результат AI-анализа фото
  if (step === 1) {
    return `
    <div class="smart-kitchen-modal">
      <div class="smart-kitchen-modal-header">
        <button class="smart-kitchen-back-btn" data-close-smart-kitchen="1">←</button>
        <span class="smart-kitchen-modal-title">Результат анализа</span>
        <div style="width:32px;"></div>
      </div>
      <div class="smart-kitchen-modal-content">
        ${kitchen.imagePreview ? `
          <div style="text-align:center;">
            <img src="${kitchen.imagePreview}" style="max-width:200px; max-height:200px; border-radius:12px; margin-bottom:16px;" />
            ${kitchen.aiAnalyzing ? `
              <div style="font-weight:700; margin-bottom:6px;">🤖 Анализирую фото...</div>
              <div class="subtitle">ИИ определяет калории и состав блюда</div>
            ` : kitchen.aiResult ? `
              <div style="font-weight:700; margin-bottom:6px;">✅ Анализ завершен!</div>
              <div style="background:var(--bg-card); padding:16px; border-radius:12px; margin:12px 0;">
                <div style="font-weight:700; font-size:18px; margin-bottom:12px;">${escapeHtml(kitchen.aiResult.name)}</div>
                <div style="margin-bottom:16px;">
                  <div style="font-size:13px; color:#8a95a8; margin-bottom:8px;">ПОРЦИЯ</div>
                  <div style="display:flex; align-items:center; gap:12px; justify-content:center;">
                    <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="decrementAiQuantity()">−</button>
                    <div class="ai-quantity-display" style="font-size:20px; font-weight:700; min-width:80px; text-align:center;">${kitchen.aiQuantity || 1}x</div>
                    <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="incrementAiQuantity()">+</button>
                  </div>
                  <div style="font-size:11px; color:#8a95a8; margin-top:6px;">1 порция = ${kitchen.aiResult.calories} ккал</div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
                  <div style="background:rgba(255,107,50,0.15); padding:10px; border-radius:10px; text-align:center;">
                    <div style="font-size:20px;">🔥</div>
                    <div class="ai-kcal-value" style="font-weight:700; font-size:14px;">${Math.round(kitchen.aiResult.calories * (kitchen.aiQuantity || 1))} ккал</div>
                  </div>
                  <div style="background:rgba(255,82,82,0.15); padding:10px; border-radius:10px; text-align:center;">
                    <div style="font-size:20px;">🥩</div>
                    <div class="ai-protein-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.protein * (kitchen.aiQuantity || 1))}г</div>
                  </div>
                  <div style="background:rgba(255,214,10,0.15); padding:10px; border-radius:10px; text-align:center;">
                    <div style="font-size:20px;">🧈</div>
                    <div class="ai-fats-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.fats * (kitchen.aiQuantity || 1))}г</div>
                  </div>
                  <div style="background:rgba(52,199,89,0.15); padding:10px; border-radius:10px; text-align:center;">
                    <div style="font-size:20px;">🍞</div>
                    <div class="ai-carbs-value" style="font-weight:700; font-size:14px;">${round1(kitchen.aiResult.carbs * (kitchen.aiQuantity || 1))}г</div>
                  </div>
                </div>
              </div>
              <div class="split">
                <button class="btn btn-secondary" data-kitchen-step="0">Другое фото</button>
                <button class="btn btn-primary" data-add-ai-result>Добавить в дневник</button>
              </div>
            ` : ''}
          </div>
        ` : `
          <div style="font-size: 56px; text-align:center;">📱</div>
          <div style="text-align:center;">
            <div style="font-weight:700; margin-bottom:6px;">Выберите способ добавления фото</div>
            <div class="subtitle">Сделайте фото или выберите из галереи</div>
          </div>
        `}
      </div>
    </div>
  `;
  }

  // Шаг 2: Ручной ввод или результат AI
  if (step === 2) {
    const aiResult = appState.aiParseResult;
    
    // Если есть результат AI — показываем карточку
    if (aiResult && !aiResult.error) {
      const qty = window.__aiQuantity || 1;
      return `
      <div class="smart-kitchen-modal">
        <div class="smart-kitchen-modal-header">
          <button class="smart-kitchen-back-btn" data-close-smart-kitchen="1">←</button>
          <span class="smart-kitchen-modal-title">Результат анализа</span>
          <div style="width:32px;"></div>
        </div>
        <div class="smart-kitchen-modal-content">
          <div style="text-align:center;">
            <div style="font-size:56px; margin-bottom:8px;">🍽</div>
            <div style="font-weight:700; font-size:18px; margin-bottom:12px;">${escapeHtml(aiResult.name)}</div>
            <div style="margin-bottom:16px;">
              <div style="font-size:13px; color:#8a95a8; margin-bottom:8px;">ПОРЦИЯ</div>
              <div style="display:flex; align-items:center; gap:12px; justify-content:center;">
                <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="decrementAiQuantity()">−</button>
                <div style="font-size:20px; font-weight:700; min-width:80px; text-align:center;">${qty}x</div>
                <button style="width:36px; height:36px; border-radius:10px; background:var(--bg-input); border:none; color:white; font-size:20px; cursor:pointer;" onclick="incrementAiQuantity()">+</button>
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
              <div style="background:rgba(255,107,50,0.15); padding:10px; border-radius:10px; text-align:center;">
                <div style="font-size:20px;">🔥</div>
                <div style="font-weight:700; font-size:14px;">${Math.round(aiResult.calories * qty)} ккал</div>
              </div>
              <div style="background:rgba(255,82,82,0.15); padding:10px; border-radius:10px; text-align:center;">
                <div style="font-size:20px;">🥩</div>
                <div style="font-weight:700; font-size:14px;">${round1(aiResult.protein * qty)}г</div>
              </div>
              <div style="background:rgba(255,214,10,0.15); padding:10px; border-radius:10px; text-align:center;">
                <div style="font-size:20px;">🧈</div>
                <div style="font-weight:700; font-size:14px;">${round1(aiResult.fats * qty)}г</div>
              </div>
              <div style="background:rgba(52,199,89,0.15); padding:10px; border-radius:10px; text-align:center;">
                <div style="font-size:20px;">🍞</div>
                <div style="font-weight:700; font-size:14px;">${round1(aiResult.carbs * qty)}г</div>
              </div>
            </div>
            <div class="split">
              <button class="btn btn-secondary" data-kitchen-step="2-back">Изменить</button>
              <button class="btn btn-primary" data-add-ai-result>Добавить в дневник</button>
            </div>
          </div>
        </div>
      </div>
    `;
    }

    // Нет результата — показываем форму ввода
    return `
    <div class="smart-kitchen-modal">
      <div class="smart-kitchen-modal-header">
        <button class="smart-kitchen-back-btn" data-close-smart-kitchen="1">←</button>
        <span class="smart-kitchen-modal-title">Ручной ввод</span>
        <div style="width:32px;"></div>
      </div>
      <div class="smart-kitchen-modal-content">
        <div class="card panel stack">
          <label class="manual-label">ЧТО ВЫ СЪЕЛИ?</label>
          <div class="textarea-wrapper">
            <textarea id="meal-text-input" class="meal-textarea" placeholder="Например: Овсянка с мёдом и капучино…" onclick="event.stopPropagation()" oninput="event.stopPropagation(); window.__mealText=this.value">${escapeHtml(kitchen.manualInputText || '')}</textarea>
            <button class="mic-btn" data-mic="1">🎤</button>
          </div>
        </div>
        <button class="btn btn-calculate" data-calculate="1" ${!appState.userData?.premium ? 'disabled title="Требуется Premium"' : ''}>
          <span id="calculate-text">${appState.userData?.premium ? 'РАССЧИТАТЬ' : '🔒 PREMIUM'}</span>
        </button>
        <button class="btn btn-secondary" data-kitchen-step="0" style="margin-top:12px;">Назад</button>
      </div>
    </div>
  `;
  }

  // Остальные шаги - генерация рецептов (старая логика)
  const mealTypes = [
    { id: 'breakfast', label: '🥞 Завтрак' },
    { id: 'lunch', label: '🍽 Обед' },
    { id: 'dinner', label: '🌙 Ужин' },
    { id: 'snack', label: '⚡ Перекус' },
  ];

  const recipes = appState.smartKitchenRecipes || [];
  const recipesHTML = recipes.length > 0 ? `
    <div class="smart-kitchen-results">
      ${recipes.map((recipe, idx) => `
        <div class="sk-recipe-card" data-read-recipe="${idx}">
          <div class="sk-recipe-card-top">
            <div class="sk-recipe-card-title-row">
              <div class="sk-recipe-card-title">${escapeHtml(recipe.name)}</div>
              <button class="sk-recipe-fav-btn" data-sk-fav-toggle="${idx}">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a95a8" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </button>
            </div>
            <div class="sk-recipe-badges">
              <span class="sk-badge sk-badge-time">⏱ ${recipe.time_minutes || 15} мин</span>
              <span class="sk-badge sk-badge-diff">🟢 Легко</span>
            </div>
            <div class="sk-macros-row">
              <div class="sk-macro sk-macro-cal">
                <div class="sk-macro-label">ККАЛ</div>
                <div class="sk-macro-value">${recipe.calories}</div>
              </div>
              <div class="sk-macro sk-macro-p">
                <div class="sk-macro-label">Б</div>
                <div class="sk-macro-value">${recipe.protein}г</div>
              </div>
              <div class="sk-macro sk-macro-f">
                <div class="sk-macro-label">Ж</div>
                <div class="sk-macro-value">${recipe.fats || 0}г</div>
              </div>
              <div class="sk-macro sk-macro-c">
                <div class="sk-macro-label">У</div>
                <div class="sk-macro-value">${recipe.carbs || 0}г</div>
              </div>
            </div>
            <button class="sk-read-btn">ЧИТАТЬ <span>→</span></button>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  return `
    <div class="smart-kitchen-modal">
      <div class="smart-kitchen-modal-header">
        <button class="smart-kitchen-back-btn" data-close-smart-kitchen="1">←</button>
        <span class="smart-kitchen-modal-title">Smart Kitchen</span>
        <div style="width:32px;"></div>
      </div>

      <div class="smart-kitchen-modal-content">
        <div class="smart-kitchen-meal-types">
          ${mealTypes.map(mt => `
            <button class="smart-kitchen-meal-btn ${appState.smartKitchenMealType === mt.id ? 'active' : ''}"
              data-smart-kitchen-meal="${mt.id}">
              ${mt.label}
            </button>
          `).join('')}
        </div>

        <div class="smart-kitchen-card">
          <label class="smart-kitchen-label">ПРОДУКТЫ</label>
          <div class="smart-kitchen-textarea-wrapper">
            <textarea id="smart-kitchen-input" class="smart-kitchen-textarea" placeholder="Напишите список продуктов (например: яйца, томаты, сыр)…"></textarea>
            <button class="smart-kitchen-mic-btn" data-smart-kitchen-mic="1">🎤</button>
          </div>
        </div>

        <button class="smart-kitchen-btn" data-smart-kitchen-generate="1">
          <span id="smart-kitchen-btn-text">ПРИДУМАТЬ РЕЦЕПТЫ</span>
        </button>

        ${recipesHTML}
      </div>
    </div>
  `;
}

function renderRecipeDetail() {
  const recipe = appState.selectedRecipeDetail;
  if (!recipe) return '';

  const ingredients = recipe.ingredients || [];
  const steps = recipe.steps || [];

  return `
    <div class="recipe-detail-modal" data-recipe-detail>
      <div class="recipe-detail-header">
        <button class="recipe-detail-back" data-close-recipe-detail="1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <span class="recipe-detail-title">${escapeHtml(recipe.name)}</span>
        <button class="recipe-detail-fav" data-recipe-detail-fav="1">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a95a8" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>

      <div class="recipe-detail-content">
        <div class="recipe-detail-macros">
          <div class="sk-macro sk-macro-cal">
            <div class="sk-macro-label">ККАЛ</div>
            <div class="sk-macro-value">${recipe.calories}</div>
          </div>
          <div class="sk-macro sk-macro-p">
            <div class="sk-macro-label">Б</div>
            <div class="sk-macro-value">${recipe.protein}г</div>
          </div>
          <div class="sk-macro sk-macro-f">
            <div class="sk-macro-label">Ж</div>
            <div class="sk-macro-value">${recipe.fats || 0}г</div>
          </div>
          <div class="sk-macro sk-macro-c">
            <div class="sk-macro-label">У</div>
            <div class="sk-macro-value">${recipe.carbs || 0}г</div>
          </div>
        </div>

        ${ingredients.length > 0 ? `
          <div class="recipe-detail-section">
            <div class="recipe-detail-section-title">ИНГРЕДИЕНТЫ</div>
            <div class="recipe-detail-ingredients">
              ${ingredients.map(ing => `
                <div class="recipe-ing-item">
                  <span class="recipe-ing-dot"></span>
                  <span>${escapeHtml(ing)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${steps.length > 0 ? `
          <div class="recipe-detail-section">
            <div class="recipe-detail-section-title">ПРИГОТОВЛЕНИЕ</div>
            <div class="recipe-detail-steps">
              ${steps.map((step, i) => `
                <div class="recipe-step-card">
                  <span class="recipe-step-num">${i + 1}</span>
                  <span class="recipe-step-text">${escapeHtml(step)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="recipe-detail-actions">
          <button class="recipe-action-btn recipe-action-btn-shopping" data-recipe-shopping="${escapeHtml(recipe.name)}">
            🛒 В СПИСОК ПОКУПОК
          </button>
        </div>
      </div>

      ${appState.aiChefWorking ? `
        <div class="ai-chef-panel working">
          <div class="ai-chef-header">
            <span class="ai-chef-icon">✨</span>
            <span class="ai-chef-title">AI Chef</span>
          </div>
          <div class="ai-chef-status">Шеф дорабатывает...</div>
        </div>
      ` : `
        <div class="ai-chef-panel">
          <div class="ai-chef-header">
            <span class="ai-chef-icon">✨</span>
            <span class="ai-chef-title">AI Chef</span>
            <span class="ai-chef-sparkle">✨</span>
          </div>
          <div class="ai-chef-buttons">
            <button class="ai-chef-btn" data-ai-chef="less-cal" data-recipe-idx="${appState.smartKitchenRecipes.indexOf(recipe)}">
              🔥 Меньше калорий
            </button>
            <button class="ai-chef-btn" data-ai-chef="more-cal" data-recipe-idx="${appState.smartKitchenRecipes.indexOf(recipe)}">
              🔥 Больше калорий
            </button>
            <button class="ai-chef-btn" data-ai-chef="more-protein" data-recipe-idx="${appState.smartKitchenRecipes.indexOf(recipe)}">
              💪 Больше белка
            </button>
            <button class="ai-chef-btn" data-ai-chef="less-fat" data-recipe-idx="${appState.smartKitchenRecipes.indexOf(recipe)}">
              🥑 Меньше жиров
            </button>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderWeighModal() {
  if (!appState.weighModalOpen) return '';

  const today = new Date().toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit', year: 'numeric'});
  const activeTab = appState.weighModalTab || 'new';

  return `
    <div class="weigh-modal-backdrop open" data-close-weigh="1">
      <div class="weigh-modal" data-weigh-modal>
        <div class="weigh-modal-header">
          <span class="weigh-modal-title">Вес</span>
          <button class="weigh-modal-close" data-close-weigh="1">×</button>
        </div>

        <div class="weigh-modal-tabs">
          <button class="weigh-modal-tab ${activeTab === 'new' ? 'active' : ''}" data-weigh-tab="new">НОВЫЙ</button>
          <button class="weigh-modal-tab ${activeTab === 'history' ? 'active' : ''}" data-weigh-tab="history">ИСТОРИЯ</button>
        </div>

        ${activeTab === 'new' ? `
          <div class="weigh-modal-content">
            <div class="weigh-input-card">
              <div class="weigh-input-header">
                <span class="weigh-input-label">НОВЫЙ ВЕС</span>
                <span class="weigh-input-date">${today}</span>
              </div>
              <input type="number" step="0.1" id="weigh-new-input" class="weigh-new-input" placeholder="0.0" />
            </div>
            <button class="weigh-save-btn" data-save-weigh="1">СОХРАНИТЬ</button>
          </div>
        ` : `
          <div class="weigh-modal-content">
            <div class="weigh-history-list" id="weigh-history-list">
              <div class="weigh-history-empty">История пуста</div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderMeasureModal() {
  if (!appState.measureModalOpen) return '';

  const activeTab = appState.measureModalTab || 'new';

  return `
    <div class="measure-modal-backdrop open" data-close-measure="1">
      <div class="measure-modal" data-measure-modal>
        <div class="measure-modal-header">
          <span class="measure-modal-title">Замеры тела</span>
          <button class="measure-modal-close" data-close-measure="1">×</button>
        </div>

        <div class="measure-modal-tabs">
          <button class="measure-modal-tab ${activeTab === 'new' ? 'active' : ''}" data-measure-tab="new">НОВЫЙ</button>
          <button class="measure-modal-tab ${activeTab === 'history' ? 'active' : ''}" data-measure-tab="history">ИСТОРИЯ</button>
        </div>

        ${activeTab === 'new' ? `
          <div class="measure-modal-content">
            <div class="measure-inputs-grid">
              <div class="measure-input-item">
                <label class="measure-label">ГРУДЬ</label>
                <input type="number" step="0.1" id="measure-chest" class="measure-input" placeholder="—" />
                <span class="measure-unit">см</span>
              </div>
              <div class="measure-input-item">
                <label class="measure-label">ТАЛИЯ</label>
                <input type="number" step="0.1" id="measure-waist" class="measure-input" placeholder="—" />
                <span class="measure-unit">см</span>
              </div>
              <div class="measure-input-item">
                <label class="measure-label">БЁДРА</label>
                <input type="number" step="0.1" id="measure-hips" class="measure-input" placeholder="—" />
                <span class="measure-unit">см</span>
              </div>
              <div class="measure-input-item">
                <label class="measure-label">НОГА</label>
                <input type="number" step="0.1" id="measure-thigh" class="measure-input" placeholder="—" />
                <span class="measure-unit">см</span>
              </div>
              <div class="measure-input-item">
                <label class="measure-label">РУКА</label>
                <input type="number" step="0.1" id="measure-arm" class="measure-input" placeholder="—" />
                <span class="measure-unit">см</span>
              </div>
            </div>
            <button class="measure-save-btn" data-save-measure="1">СОХРАНИТЬ</button>
          </div>
        ` : `
          <div class="measure-modal-content">
            <div class="measure-history-list" id="measure-history-list">
              <div class="measure-history-empty">История пуста</div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderDeleteModal() {
  if (!appState.deleteModalOpen) {
    return '';
  }

  return `
    <div id="delete-modal" class="delete-modal open">
      <div class="delete-content">
        <div class="delete-header">
          <h2>Удаление аккаунта</h2>
          <button class="close-btn" data-close-delete>×</button>
        </div>
        <div class="delete-body">
          <div class="delete-warning">
            <div class="warning-icon">⚠️</div>
            <p><strong>Внимание!</strong></p>
            <p>Это действие нельзя отменить. Все ваши данные будут безвозвратно удалены:</p>
            <ul>
              <li>История приемов пищи</li>
              <li>Достижения и прогресс</li>
              <li>Настройки профиля</li>
              <li>Участие в рейтингах</li>
            </ul>
          </div>
          
          <div class="delete-confirm">
            <p>Вы уверены, что хотите удалить свой аккаунт?</p>
          </div>
          
          <div class="delete-actions">
            <button class="btn btn-cancel" data-close-delete>Отмена</button>
            <button class="btn btn-delete-danger" data-confirm-delete>Удалить навсегда</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPrivacyModal() {
  if (!appState.privacyModalOpen) {
    return '';
  }

  return `
    <div id="privacy-modal" class="privacy-modal open">
      <div class="privacy-content">
        <div class="privacy-header">
          <h2>Политика конфиденциальности EathWM</h2>
          <button class="close-btn" data-close-privacy>×</button>
        </div>
        <div class="privacy-body">
          <p><strong>Последнее обновление:</strong> 6 апреля 2026 г.</p>

          <h3>1. Введение</h3>
          <p>EathWM ("мы", "нас" или "наш") уважает вашу конфиденциальность. Данная Политика описывает, как мы собираем, используем и защищаем ваши данные при использовании нашего Telegram Mini App.</p>
          
          <h3>2. Какие данные мы собираем</h3>
          <p>Мы собираем минимально необходимый объем данных для работы сервиса:</p>
          <ul>
            <li>Telegram ID и Имя: Для идентификации аккаунта и синхронизации настроек.</li>
            <li>Данные о питании: Фотографии еды, которые вы загружаете, и текстовые описания для анализа КБЖУ.</li>
            <li>Физические параметры: Вес, рост, возраст, пол (только если вы их укажете для расчета норм).</li>
            <li>История активности: Логи приемов пищи и изменения веса.</li>
          </ul>
          
          <h3>3. Использование Искусственного Интеллекта</h3>
          <p>Для анализа фотографий и текста мы используем сторонние сервисы ИИ (Google Gemini / OpenAI через OpenRouter).</p>
          <ul>
            <li>Фотографии и текстовые запросы отправляются провайдеру ИИ анонимно.</li>
            <li>Мы не передаем провайдеру ваши личные данные (имя, ID).</li>
          </ul>
          
          <h3>4. Хранение данных</h3>
          <p>Ваши данные хранятся в защищенной базе данных Supabase. Мы принимаем разумные меры безопасности для защиты от несанкционированного доступа.</p>
          
          <h3>5. Права пользователя</h3>
          <p>В соответствии с GDPR вы имеете право:</p>
          <ul>
            <li>Запросить копию своих данных.</li>
            <li>Исправить неточные данные.</li>
            <li>Удалить аккаунт: Вы можете полностью удалить все свои данные нажатием одной кнопки в разделе "Настройки" приложения.</li>
          </ul>
          
          <h3>6. Контакты</h3>
          <p>По вопросам конфиденциальности пишите: EathWM@gmail.com</p>

          <div class="privacy-footer">
            <p><strong>EathWM AI © 2026</strong></p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAiAnalysisModal() {
  if (!appState.aiAnalysisModalOpen) {
    return '';
  }

  const result = appState.aiAnalysisResult;
  if (!result) return '';

  const analysis = result.analysis || result.report || result.text || JSON.stringify(result, null, 2);
  const isDeep = result.analysis_type === 'deep' || result.period;
  const title = isDeep ? '🔬 Глубокий AI-анализ' : '🪄 AI Анализ прогресса';
  const subtitle = isDeep ? `<div style="color:#8a95a8;font-size:13px;margin-top:4px;">Период: ${result.period || '14 дней'} · Дней данных: ${result.days_analyzed || '—'}</div>` : '';

  // Преобразуем markdown в HTML
  let html = analysis
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^\* (.*$)/gim, '<li>$1</li>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    .replace(/^\d+\.\s+(.*$)/gim, '<div style="margin-left:16px;">$1</div>')
    .replace(/\n/g, '<br>');

  return `
    <div id="ai-analysis-modal" class="privacy-modal open">
      <div class="privacy-content" style="max-width:95vw; max-height:90vh; overflow-y:auto;">
        <div class="privacy-header">
          <h2>${title}</h2>
          ${subtitle}
          <button class="close-btn" data-close-ai-analysis>×</button>
        </div>
        <div class="privacy-body" style="white-space:normal; line-height:1.7; font-size:14px; padding:12px; background:rgba(99,102,241,0.06); border-radius:8px; margin-top:12px;">
          ${html}
        </div>
      </div>
    </div>
  `;
}

function renderTermsModal() {
  if (!appState.termsModalOpen) {
    return '';
  }

  return `
    <div id="terms-modal" class="terms-modal open">
      <div class="terms-content">
        <div class="terms-header">
          <h2>Условия использования</h2>
          <button class="close-btn" data-close-terms>×</button>
        </div>
        <div class="terms-body">
          <p><strong>Последнее обновление:</strong> 6 апреля 2026 г.</p>

          <h3>1. Принятие условий</h3>
          <p>Используя приложение EathWM, вы соглашаетесь с данными Условиями. Если вы не согласны, пожалуйста, прекратите использование приложения.</p>

          <h3>2. Отказ от медицинской ответственности (Medical Disclaimer)</h3>
          <div class="highlight">
            <p><strong>EathWM не является медицинским приложением.</strong></p>
            <ul>
              <li>Вся информация, расчеты калорий и советы ИИ носят исключительно информационный характер.</li>
              <li>Мы не даем медицинских рекомендаций, диагнозов или планов лечения.</li>
              <li>Перед изменением рациона или началом диеты обязательно проконсультируйтесь с врачом.</li>
            </ul>
          </div>
          
          <h3>3. Точность данных ИИ</h3>
          <p>Приложение использует технологии Искусственного Интеллекта для оценки калорийности. ИИ может ошибаться. Мы не гарантируем 100% точность определения веса продуктов или их состава. Используйте данные как ориентир, а не как абсолютную истину.</p>
          
          <h3>4. Подписки и оплата</h3>
          <p>Некоторые функции доступны по подписке (Telegram Stars). Платежи обрабатываются платформой Telegram. Возврат средств регулируется правилами Telegram.</p>
          
          <h3>5. Ограничение ответственности</h3>
          <p>Мы предоставляем сервис "как есть" (as is). Разработчики не несут ответственности за любые прямые или косвенные убытки, возникшие в результате использования приложения.</p>
          
          <h3>6. Изменения</h3>
          <p>Мы оставляем за собой право обновлять эти условия в любое время. Продолжение использования приложения означает согласие с обновлениями.</p>
          
          <div class="terms-footer">
            <p><strong>EathWM AI © 2026</strong></p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderJournalModal() {
  if (!appState.journalModalOpen) {
    return '';
  }

  const activeTab = appState.journalTab || 'days';
  const user = appState.userData;
  const dailyCalories = user?.dailyCalories || 2000;
  
  // Получаем данные за сегодня
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = (user?.meals || []).filter(m => m.timestamp.startsWith(today));
  const eatenCalories = user?.eatenCalories || 0;
  const eatenProtein = user?.eatenProtein || 0;
  const eatenFats = user?.eatenFats || 0;
  const eatenCarbs = user?.eatenCarbs || 0;
  const caloriePercent = Math.round((eatenCalories / dailyCalories) * 100);
  const proteinPercent = Math.round((eatenProtein / (user?.dailyProtein || 1)) * 100);
  const fatsPercent = Math.round((eatenFats / (user?.dailyFats || 1)) * 100);
  const carbsPercent = Math.round((eatenCarbs / (user?.dailyCarbs || 1)) * 100);

  return `
    <div id="journal-modal" class="journal-modal open">
      <div class="journal-header">
        <button class="journal-back-btn" data-close-journal="1">←</button>
        <span class="journal-title">Журнал</span>
        <div class="journal-tabs">
          <button class="journal-tab ${activeTab === 'days' ? 'active' : ''}" data-journal-tab="days">ДНИ</button>
          <button class="journal-tab ${activeTab === 'stats' ? 'active' : ''}" data-journal-tab="stats">СТАТИСТИКА</button>
        </div>
      </div>

      <div class="journal-content">
        ${activeTab === 'days' ? `
          <div class="week-strip">
            ${renderWeekStripHTML(today)}
          </div>
          
          <div class="day-card">
            <div class="day-card-header">
              <div class="day-card-date">${new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</div>
              <div class="day-card-percent">${caloriePercent}%</div>
            </div>
            <div class="day-card-calories">
              <span class="day-card-kcal">${eatenCalories}</span>
              <span class="day-card-unit">ккал</span>
            </div>
            <div class="day-card-progress">
              <div class="day-card-bar">
                <div class="day-card-bar-fill" style="width: ${caloriePercent}%"></div>
              </div>
              <div class="day-card-bar-label">${proteinPercent}%</div>
            </div>
            <div class="day-card-macros">
              <div class="day-card-macro">
                <span class="day-card-macro-label">БЕЛКИ</span>
                <span class="day-card-macro-value">${eatenProtein}г</span>
              </div>
              <div class="day-card-macro">
                <span class="day-card-macro-label">ЖИРЫ</span>
                <span class="day-card-macro-value">${eatenFats}г</span>
              </div>
              <div class="day-card-macro">
                <span class="day-card-macro-label">УГЛЕВОДЫ</span>
                <span class="day-card-macro-value">${eatenCarbs}г</span>
              </div>
            </div>
          </div>
          
          <div class="meals-list">
            ${todayMeals.length === 0 ? `
              <div class="meals-empty">
                <div class="meals-empty-icon">🍽️</div>
                <div class="meals-empty-text">Пока пусто</div>
              </div>
            ` : todayMeals.map((m, idx) => `
              <div class="meal-item" data-open-meal-card="${idx}" data-meal-date="${today}" style="cursor:pointer;">
                <div class="meal-item-icon">🍽️</div>
                <div class="meal-item-body">
                  <div class="meal-item-name">${escapeHtml(m.name)}</div>
                  <div class="meal-item-kcal">${m.calories} ккал</div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="stats-filter">
            <div class="stats-period-group">
              <button class="stats-filter-btn ${appState.statsPeriod === 'week' ? 'active' : ''}" data-stats-period="week">НЕДЕЛЯ</button>
              <button class="stats-filter-btn ${appState.statsPeriod === 'month' ? 'active' : ''}" data-stats-period="month" ${!user.premium ? 'disabled title="Требуется Premium"' : ''}>МЕСЯЦ${!user.premium ? ' 🔒' : ''}</button>
              <button class="stats-filter-btn ${appState.statsPeriod === 'year' ? 'active' : ''}" data-stats-period="year" ${!user.premium ? 'disabled title="Требуется Premium"' : ''}>ГОД${!user.premium ? ' 🔒' : ''}</button>
            </div>
            <div class="stats-icons-group">
              <button class="stats-icon-btn ${appState.statsView === 'calories' ? 'active' : ''}" data-stats-view="calories">🔥</button>
              <button class="stats-icon-btn ${appState.statsView === 'macros' ? 'active' : ''}" data-stats-view="macros">📊</button>
            </div>
          </div>
          
          <div class="avg-card">
            <div class="avg-card-header">
              <span class="avg-card-label">СРЕДНЕЕ ЗА ПЕРИОД</span>
              <span class="avg-card-goal">ЦЕЛЬ <span class="avg-card-goal-value">${appState.statsData?.goal || dailyCalories}</span></span>
            </div>
            <div class="avg-card-content">
              <span class="avg-card-kcal">${appState.statsData?.avgCalories || 0}</span>
              <span class="avg-card-unit">ккал</span>
            </div>
            <div class="stats-chart-wrapper">
              <canvas id="stats-chart" width="320" height="150"></canvas>
            </div>
          </div>
          
          <div class="macros-stats-card">
            <div class="macros-stats-header">МАКРОСЫ</div>
            <div class="macros-stats-row">
              <div class="macro-stat-badge">
                <div class="dot protein"></div>
                <span class="macro-label-sm">БЕЛКИ</span>
                <span class="macro-stat-val">${appState.statsData?.avgProtein || 0}г</span>
              </div>
              <div class="macro-stat-divider"></div>
              <div class="macro-stat-badge">
                <div class="dot fats"></div>
                <span class="macro-label-sm">ЖИРЫ</span>
                <span class="macro-stat-val">${appState.statsData?.avgFats || 0}г</span>
              </div>
              <div class="macro-stat-divider"></div>
              <div class="macro-stat-badge">
                <div class="dot carbs"></div>
                <span class="macro-label-sm">УГЛЕВОДЫ</span>
                <span class="macro-stat-val">${appState.statsData?.avgCarbs || 0}г</span>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderWeekStripHTML(selectedDate) {
  const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
  const today = new Date();
  const strip = [];
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dayName = days[date.getDay()];
    const dayNum = date.getDate();
    const isSelected = date.toISOString().split('T')[0] === selectedDate;
    
    strip.push(`
      <div class="day-chip ${isSelected ? 'active' : ''}">
        <div class="day-chip-name">${dayName}</div>
        <div class="day-chip-num">${dayNum}</div>
      </div>
    `);
  }
  
  return strip.join('');
}

function renderMealDetailsModal() {
  // Если открыто конкретное блюдо — показываем его детали
  if (appState.mealDetailsModalOpen && appState.selectedMealDetails) {
    const meal = appState.selectedMealDetails;
    const score = meal.nutri_score || {};
    const emoji = getMealEmoji(meal.name);
    const categoryLabel = {
      breakfast: '🌅 Завтрак',
      lunch: '☀️ Обед',
      dinner: '🌙 Ужин',
      snack: '🍪 Перекус',
    }[meal.category] || meal.category;

    return `
      <div id="meal-details-modal" class="meal-details-modal open" data-meal-details-modal>
        <div class="meal-details-overlay" data-close-meal-details></div>
        <div class="meal-details-sheet">
          <!-- Заголовок -->
          <div class="meal-details-header-row">
            <button class="meal-details-close-btn" data-close-meal-details>✕</button>
            <button class="meal-details-fav-btn">${score.score ? (score.health_icon || '❤️') : '🤍'}</button>
          </div>

          <!-- Название блюда и оценка -->
          <div class="meal-details-title-row">
            <div class="meal-details-emoji-large">${emoji}</div>
            <div class="meal-details-title-info">
              <div class="meal-details-dish-name">${escapeHtml(meal.name)}</div>
              ${score.score ? `<div class="meal-details-score-badge">${score.health_icon || '❤️'} ${score.score}/10</div>` : ''}
            </div>
          </div>

          <!-- Редактирование веса -->
          <div class="meal-details-weight-card">
            <div class="meal-details-weight-label">РЕДАКТИРОВАТЬ ВЕС</div>
            <div class="meal-details-weight-control">
              <button class="meal-weight-btn" data-weight-change="-1">−</button>
              <div class="meal-details-weight-input">
                <input type="number" class="meal-details-weight-value" id="meal-weight-input" value="${meal.quantity * 100 || 100}" min="1" max="1000" 
                  data-base-weight="${meal.quantity * 100 || 100}"
                  data-base-calories="${meal.calories}"
                  data-base-protein="${meal.protein}"
                  data-base-fats="${meal.fats}"
                  data-base-carbs="${meal.carbs}"
                  readonly
                />
                <span class="meal-details-weight-unit">г</span>
              </div>
              <button class="meal-weight-btn" data-weight-change="1">+</button>
            </div>
          </div>

          <!-- Калории -->
          <div class="meal-details-calories-card">
            <div class="meal-details-calories-label">Калории</div>
            <div class="meal-details-calories-value" id="meal-calories-value">${meal.calories}</div>
          </div>

          <!-- Макросы -->
          <div class="meal-details-macros-row">
            <div class="meal-details-macro-card protein">
              <div class="meal-details-macro-label-small">БЕЛКИ</div>
              <div class="meal-details-macro-value-small" id="meal-protein-value">${meal.protein}г</div>
            </div>
            <div class="meal-details-macro-card fats">
              <div class="meal-details-macro-label-small">ЖИРЫ</div>
              <div class="meal-details-macro-value-small" id="meal-fats-value">${meal.fats}г</div>
            </div>
            <div class="meal-details-macro-card carbs">
              <div class="meal-details-macro-label-small">УГЛЕВОДЫ</div>
              <div class="meal-details-macro-value-small" id="meal-carbs-value">${meal.carbs}г</div>
            </div>
          </div>

          <!-- Время -->
          <div class="meal-details-time">
            🕐 ${new Date(meal.timestamp).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit'})} · ${categoryLabel}
          </div>

          <!-- Кнопка закрыть -->
          <button class="meal-details-close-action" data-close-meal-details>ЗАКРЫТЬ</button>

          <!-- Кнопка удалить -->
          <button class="meal-details-delete-action" data-delete-meal="${meal.id}">
            🗑️ УДАЛИТЬ ЗАПИСЬ
          </button>
        </div>
      </div>
    `;
  }

  // Иначе показыв общую сводку за день (старый вариант)
  const user = appState.userData;
  if (!user) return '';

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = (user.meals || []).filter(m => m.timestamp.startsWith(today));
  const totalCalories = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);
  const totalFats = todayMeals.reduce((sum, m) => sum + m.fats, 0);
  const totalCarbs = todayMeals.reduce((sum, m) => sum + m.carbs, 0);
  const caloriePercent = Math.round((user.eatenCalories / user.dailyCalories) * 100);

  return `
    <div id="meal-details-modal" class="meal-details-modal">
      <div class="meal-details-content">
        <div class="meal-details-header">
          <button class="meal-details-back-btn" data-close-meal-details>←</button>
          <span class="meal-details-title">Съедено сегодня</span>
          <div style="width:24px;"></div>
        </div>

        <div class="meal-details-summary">
          <div class="meal-details-date">${new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</div>
          <div class="meal-details-percent-badge">${caloriePercent}%</div>
        </div>

        <div class="meal-details-progress">
          <div class="meal-details-bar">
            <div class="meal-details-bar-fill" style="width: ${Math.min(caloriePercent, 100)}%"></div>
          </div>
          <div class="meal-details-bar-label">${Math.round(caloriePercent)}%</div>
        </div>

        <div class="meal-details-macros">
          <div class="meal-details-macro-item">
            <span class="meal-details-macro-label">БЕЛКИ</span>
            <span class="meal-details-macro-value">${totalProtein.toFixed(1)}г</span>
          </div>
          <div class="meal-details-macro-item">
            <span class="meal-details-macro-label">ЖИРЫ</span>
            <span class="meal-details-macro-value">${totalFats.toFixed(1)}г</span>
          </div>
          <div class="meal-details-macro-item">
            <span class="meal-details-macro-label">УГЛЕВОДЫ</span>
            <span class="meal-details-macro-value">${totalCarbs.toFixed(1)}г</span>
          </div>
        </div>

        <div class="meal-details-list">
          ${todayMeals.length === 0 ? `
            <div class="meal-details-empty">
              <div class="meal-details-empty-icon">🍽️</div>
              <div class="meal-details-empty-text">Пока пусто</div>
            </div>
          ` : todayMeals.map((m, idx) => `
            <div class="meal-details-item" data-open-meal-card="${idx}" data-meal-date="${today}" style="cursor:pointer;">
              <div class="meal-details-item-icon">${getMealEmoji(m.name)}</div>
              <div class="meal-details-item-body">
                <div class="meal-details-item-name">${escapeHtml(m.name)}</div>
                <div class="meal-details-item-meta">${escapeHtml(m.category)} • Б:${m.protein}г Ж:${m.fats}г У:${m.carbs}г</div>
              </div>
              <div class="meal-details-item-kcal">${m.calories} ккал</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderFavorites() {
  const favorites = appState.userData?.favorites || [];
  const favoriteRecipes = appState.recipes.filter((item) => favorites.includes(item.id));
  
  // Загружаем избранные блюда из localStorage
  const identity = getClientIdentity();
  const favKey = 'meal_favorites_' + identity.externalId;
  let mealFavorites = [];
  try {
    const data = localStorage.getItem(favKey);
    mealFavorites = data ? JSON.parse(data) : [];
  } catch (e) {
    mealFavorites = [];
  }
  
  const hasAnyFavorites = favoriteRecipes.length > 0 || mealFavorites.length > 0;
  
  return `
    <section class="screen stack-lg">
      <div>
        <h1 class="title">Избранное</h1>
        <p class="subtitle">Здесь лежат быстрые рецепты и блюда, к которым ты возвращаешься чаще всего.</p>
      </div>
      
      ${hasAnyFavorites ? `
        ${mealFavorites.length > 0 ? `
          <div class="fav-section">
            <h2 class="fav-section-title">🍽️ Избранные блюда</h2>
            <div class="stack">
              ${mealFavorites.map((meal) => `
                <div class="card meal-fav-item">
                  <div class="food-emoji">${getMealEmoji(meal.name)}</div>
                  <div class="meal-fav-info">
                    <div style="font-weight:700;">${escapeHtml(meal.name)}</div>
                    <div class="tiny muted">${meal.calories} ккал • Б:${meal.protein}г Ж:${meal.fats}г У:${meal.carbs}г</div>
                  </div>
                  <button class="btn btn-chip btn-remove-meal-fav" data-remove-meal-fav="${meal.id}">✕</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        ${favoriteRecipes.length > 0 ? `
          <div class="fav-section">
            <h2 class="fav-section-title">📖 Избранные рецепты</h2>
            <div class="stack">
              ${favoriteRecipes
                .map(
                  (item) => `
                    <div class="card recipe-item">
                      <div class="food-emoji">${item.image}</div>
                      <div>
                        <div style="font-weight:700;">${item.name}</div>
                        <div class="tiny muted">${item.calories} ккал • ${item.protein} г белка</div>
                      </div>
                      <button class="btn btn-chip" data-fav-recipe="${item.id}">Убрать</button>
                    </div>
                  `,
                )
                .join("")}
            </div>
          </div>
        ` : ''}
      ` : `
        <div class="card panel empty">
          <div style="font-size: 56px;">💔</div>
          <p class="subtitle">Пока тут пусто. Нажми ❤️ на блюде или добавь рецепт из книги, и он появится здесь.</p>
        </div>
      `}
    </section>
  `;
}

function renderStats() {
  if (!appState.userData) {
    return `
      <section class="screen stack-lg">
        <div>
          <h1 class="title">График</h1>
          <p class="subtitle">Пройдите онбординг чтобы видеть статистику</p>
        </div>
        <button class="btn btn-primary" data-nav="home">На главную</button>
      </section>
    `;
  }
  const user = appState.userData;
  const bmi = calculateBmi(user.weight, user.height);
  
  // Расчёт прогресса
  const startToCurrent = user.startWeight - user.weight;
  const startToTarget = user.startWeight - user.targetWeight;
  const progressPercent = startToTarget !== 0 ? Math.round((startToCurrent / startToTarget) * 100) : 0;
  const weightToGo = Math.abs(user.targetWeight - user.weight);
  
  // Позиция указателя ИМТ (от 15 до 40)
  const bmiPosition = Math.min(100, Math.max(0, ((bmi.value - 15) / 25) * 100));

  return `
    <section class="screen stats-screen">
      <div class="stats-header">
        <h1 class="stats-title">Мой прогресс</h1>
      </div>

      <!-- БЛОК 1 — ИМТ -->
      <div class="stats-card bmi-card">
        <div class="stats-label">ИНДЕКС МАССЫ ТЕЛА</div>
        <div class="bmi-row">
          <span class="bmi-value">${bmi.value}</span>
          <span class="bmi-status" id="bmi-status" style="color: ${bmi.color}">• ${bmi.status}</span>
        </div>
        <div class="bmi-scale">
          <div class="bmi-gradient"></div>
          <div class="bmi-pointer" id="bmi-pointer" style="left: ${bmiPosition}%">▲</div>
        </div>
      </div>

      <!-- БЛОК 2 — ЧЕТЫРЕ МИНИ-КАРТОЧКИ -->
      <div class="stats-grid-2x2">
        <div class="stats-mini-card">
          <div class="mini-label">НАБРАНО</div>
          <div class="mini-value green">${startToCurrent >= 0 ? '+' : ''}${startToCurrent.toFixed(1)} КГ</div>
        </div>
        <div class="stats-mini-card">
          <div class="mini-label">ОСТАЛОСЬ</div>
          <div class="mini-value blue">${weightToGo.toFixed(1)} КГ</div>
        </div>
        <div class="stats-mini-card">
          <div class="mini-label">ПРОГРЕСС</div>
          <div class="mini-value orange">${Math.max(0, progressPercent)}%</div>
        </div>
        <div class="stats-mini-card">
          <div class="mini-label">СТАРТ</div>
          <div class="mini-value">${user.startWeight} КГ</div>
        </div>
      </div>

      <!-- БЛОК 3 — ДИНАМИКА -->
      <div class="stats-card dynamics-card">
        <div class="dynamics-header">
          <span class="dynamics-title">ДИНАМИКА</span>
          <div class="dynamics-tabs">
            <button class="dynamics-tab ${appState.dynamicsPeriod === '1m' ? 'active' : ''}" data-dynamics-period="1m">1М</button>
            <button class="dynamics-tab ${appState.dynamicsPeriod === '3m' ? 'active' : ''}" data-dynamics-period="3m" ${!user.premium ? 'disabled title="Требуется Premium"' : ''}>3М${!user.premium ? ' 🔒' : ''}</button>
            <button class="dynamics-tab ${appState.dynamicsPeriod === 'max' ? 'active' : ''}" data-dynamics-period="max" ${!user.premium ? 'disabled title="Требуется Premium"' : ''}>МАХ${!user.premium ? ' 🔒' : ''}</button>
          </div>
        </div>
        <div class="dynamics-chart">
          ${user.weights && user.weights.length > 0 ? `
            <canvas id="weight-chart" width="320" height="160"></canvas>
          ` : `
            <div class="dynamics-empty">
              <div class="dynamics-empty-icon">📅</div>
              <div class="dynamics-empty-text">НЕТ ЗАПИСЕЙ</div>
            </div>
          `}
        </div>
      </div>

      <!-- БЛОК 4 — ДНЕВНИК ТРЕНИРОВОК -->
      <div class="stats-card training-banner" data-workout-click="1">
        <div class="training-icon">🏋️</div>
        <div class="training-text">
          <div class="training-title">Дневник Тренировок</div>
          <div class="training-subtitle">ЗАПИШИ ПРОГРЕСС</div>
        </div>
        <div class="training-arrow">→</div>
      </div>

      <!-- БЛОК 5 — ДВЕ КАРТОЧКИ РЯДОМ -->
      <div class="stats-grid-2cols">
        <div class="stats-action-card weigh-card" data-weigh-click="1">
          <div class="action-icon">📊</div>
          <div class="action-text">
            <div class="action-title">Взвеситься</div>
            <div class="action-value green">${user.weight} КГ</div>
          </div>
        </div>
        <div class="stats-action-card measure-card" data-measure-click="1">
          <div class="action-icon">📏</div>
          <div class="action-text">
            <div class="action-title">Замеры тела</div>
            <div class="action-value gray">RECORD</div>
          </div>
        </div>
      </div>

      <!-- БЛОК 6 — ИИ АНАЛИТИКА -->
      <div class="stats-card ai-card ${!user.premium ? 'premium-locked' : ''}">
        <div class="ai-header">
          <span class="ai-icon">📊</span>
          <span class="ai-title">ИИ АНАЛИТИКА${!user.premium ? ' 🔒' : ''}</span>
        </div>
        <div class="ai-subtitle">${user.premium ? 'Узнайте, когда достигнете цели' : 'Доступно только Premium'}</div>
        <button class="ai-btn" data-ai-forecast="1" ${!user.premium ? 'disabled' : ''}>
          <span id="ai-forecast-text">${user.premium ? 'ПОЛУЧИТЬ ПРОГНОЗ' : 'ПРЕМИУМ'}</span>
        </button>
        <div id="ai-forecast-result" class="ai-result"></div>
      </div>
    </section>
  `;
}

function renderAchievementsScreen() {
  const user = appState.userData;
  const list = appState.achievementTemplates;
  const total = Array.isArray(list) ? list.length : 0;
  const done =
    user?.achievementCount ?? (user?.achievements?.length ?? 0);
  const cards = buildAchievementCardsHtml(list, user);
  return `
    <section class="screen stack-lg achievements-screen">
      <div class="header">
        <div class="header-content">
          <h1 class="title">Достижения</h1>
          <div class="header-actions">
            <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
            <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
            <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
          </div>
        </div>
      </div>
      <p class="achievements-screen-sub muted tiny">
        Открыто: <strong>${done}</strong>${total ? ` / ${total}` : ""}.
        Фото: <code>images/achievements/a1.png</code> или <code>images/a1.jpg</code> (id как в бэкенде).
      </p>
      <div class="achievements-grid achievements-grid--page">${cards}</div>
      <button class="btn btn-ghost" data-go-screen="earn">← Заработок</button>
    </section>
  `;
}

// Кэш для графика веса
const weightChartCache = new Map();

// Отрисовка графика веса
function drawWeightChart(weights, period = 'all') {
  const canvas = document.getElementById('weight-chart');
  if (!canvas || !weights || weights.length === 0) return;

  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 20, right: 20, bottom: 25, left: 50 };

  // Фильтруем веса по периоду
  let filteredWeights = weights;
  if (period !== 'all' && period !== 'max') {
    const now = new Date();
    let daysToFilter = 30;
    if (period === '1m') daysToFilter = 30;
    else if (period === '3m') daysToFilter = 90;

    const cutoffDate = new Date(now.getTime() - daysToFilter * 24 * 60 * 60 * 1000);
    filteredWeights = weights.filter(w => new Date(w.date) >= cutoffDate);

    if (filteredWeights.length === 0) {
      filteredWeights = weights;
    }
  }

  if (filteredWeights.length === 0) return;

  // Находим мин и макс веса
  const weightValues = filteredWeights.map(w => w.weight);
  let minWeight = Math.min(...weightValues);
  let maxWeight = Math.max(...weightValues);
  
  // Добавляем отступы для красоты
  const weightRange = maxWeight - minWeight || 1;
  minWeight = Math.floor(minWeight - weightRange * 0.1);
  maxWeight = Math.ceil(maxWeight + weightRange * 0.1);
  const adjustedRange = maxWeight - minWeight || 1;

  // Очищаем canvas
  ctx.clearRect(0, 0, width, height);

  // Функция для получения координат X
  const getX = (index) => {
    return padding.left + (index / (filteredWeights.length - 1 || 1)) * (width - padding.left - padding.right);
  };

  // Функция для получения координат Y
  const getY = (weight) => {
    return padding.top + ((maxWeight - weight) / adjustedRange) * (height - padding.top - padding.bottom);
  };

  // Рисуем горизонтальные пунктирные линии и текст оси Y
  ctx.strokeStyle = '#2a3d5e';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.fillStyle = '#5a6370';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  
  // 3 линии: макс, середина, мин
  const yLevels = [
    { value: maxWeight, y: getY(maxWeight) },
    { value: Math.round((maxWeight + minWeight) / 2), y: getY(Math.round((maxWeight + minWeight) / 2)) },
    { value: minWeight, y: getY(minWeight) }
  ];
  
  yLevels.forEach(level => {
    // Линия
    ctx.beginPath();
    ctx.moveTo(padding.left, level.y);
    ctx.lineTo(width - padding.right, level.y);
    ctx.stroke();
    
    // Текст
    ctx.fillText(level.value.toFixed(1), padding.left - 8, level.y + 4);
  });
  
  ctx.setLineDash([]);

  // Рисуем линию графика
  if (filteredWeights.length > 1) {
    ctx.beginPath();
    ctx.moveTo(getX(0), getY(filteredWeights[0].weight));
    
    for (let i = 1; i < filteredWeights.length; i++) {
      ctx.lineTo(getX(i), getY(filteredWeights[i].weight));
    }
    
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Рисуем точки
  filteredWeights.forEach((record, index) => {
    const x = getX(index);
    const y = getY(record.weight);

    // Белый центр
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    // Зелёная обводка
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Рисуем дату на оси X (только первая)
  const firstDate = new Date(filteredWeights[0].date);
  ctx.fillStyle = '#5a6370';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  
  const firstDateStr = firstDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }).replace('.', '');
  ctx.fillText(firstDateStr.toUpperCase(), padding.left, height - 8);

  // Сохраняем данные для интерактивности
  canvas.dataset.weights = JSON.stringify(filteredWeights);
  canvas.dataset.padding = JSON.stringify(padding);
  canvas.dataset.minWeight = minWeight;
  canvas.dataset.maxWeight = maxWeight;
}

// Загрузка истории веса для графика
async function loadWeightHistoryForChart(period) {
  const identity = getClientIdentity();
  if (!identity.externalId) return;
  
  try {
    const url = `/api/weight/history?external_id=${encodeURIComponent(identity.externalId)}&period=${encodeURIComponent(period)}`;
    console.log('[weight-history] Загрузка истории:', url);
    
    const data = await apiJson(url);
    const history = data.history || [];
    
    console.log('[weight-history] Получена история:', history);
    
    // Рисуем график
    drawWeightChart(history, period);
    
    // Добавляем обработчик для тултипа
    setTimeout(() => {
      attachWeightChartTooltip();
    }, 100);
    
  } catch (error) {
    console.error('[weight-history] Ошибка загрузки:', error);
  }
}

// Загрузка статистики веса (ИМТ и прогресс)
async function loadWeightStats() {
  const identity = getClientIdentity();
  if (!identity.externalId) return;
  
  try {
    const url = `/api/stats/weight?external_id=${encodeURIComponent(identity.externalId)}`;
    console.log('[weight-stats] Загрузка статистики:', url);
    
    const stats = await apiJson(url);
    console.log('[weight-stats] Получена статистика:', stats);
    
    // Обновляем блок ИМТ
    updateBmiBlock(stats);
    
    // Обновляем 4 карточки прогресса
    updateProgressCards(stats);
    
  } catch (error) {
    console.error('[weight-stats] Ошибка загрузки:', error);
  }
}

// Обновление блока ИМТ
function updateBmiBlock(stats) {
  const bmiValueEl = document.querySelector('.bmi-value');
  const bmiStatusEl = document.getElementById('bmi-status');
  const bmiPointerEl = document.getElementById('bmi-pointer');
  
  if (!bmiValueEl || !bmiStatusEl || !bmiPointerEl) return;
  
  // Значение ИМТ и метка
  bmiValueEl.textContent = stats.bmi;
  bmiStatusEl.textContent = `• ${stats.bmi_label}`;
  bmiStatusEl.style.color = stats.bmi_color;
  
  // Позиция маркера на шкале (от 10 до 40)
  const minBmi = 10;
  const maxBmi = 40;
  const bmiPosition = Math.min(100, Math.max(0, ((stats.bmi - minBmi) / (maxBmi - minBmi)) * 100));
  bmiPointerEl.style.left = `${bmiPosition}%`;
  bmiPointerEl.style.color = stats.bmi_color;
}

// Обновление 4 карточек прогресса
function updateProgressCards(stats) {
  const lostEl = document.querySelector('.mini-value.green');
  const remainingEl = document.querySelector('.mini-value.blue');
  const progressEl = document.querySelector('.mini-value.orange');
  const startEl = document.querySelectorAll('.mini-value')[3];
  
  if (!lostEl || !remainingEl || !progressEl || !startEl) return;
  
  // СБРОШЕНО
  const lostSign = stats.lost >= 0 ? '+' : '';
  lostEl.textContent = `${lostSign}${stats.lost} КГ`;
  
  // ОСТАЛОСЬ
  remainingEl.textContent = `${stats.remaining} КГ`;
  
  // ПРОГРЕСС
  progressEl.textContent = `${stats.progress_percent}%`;
  
  // СТАРТ
  startEl.textContent = `${stats.start_weight} КГ`;
}

// Обработчик тултипа для графика веса
function attachWeightChartTooltip() {
  const canvas = document.getElementById('weight-chart');
  if (!canvas) return;
  
  // Удаляем старый обработчик если есть
  canvas.removeEventListener('click', handleWeightChartClick);
  
  canvas.addEventListener('click', handleWeightChartClick);
}

function handleWeightChartClick(e) {
  const canvas = e.target;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const weights = JSON.parse(canvas.dataset.weights || '[]');
  const padding = JSON.parse(canvas.dataset.padding || '{}');
  
  if (!weights.length || !padding.left) return;
  
  const width = canvas.width;
  const height = canvas.height;
  
  // Находим ближайшую точку
  const getX = (index) => {
    return padding.left + (index / (weights.length - 1 || 1)) * (width - padding.left - padding.right);
  };
  
  const getY = (weight) => {
    const minWeight = parseFloat(canvas.dataset.minWeight || 0);
    const maxWeight = parseFloat(canvas.dataset.maxWeight || 100);
    const weightRange = maxWeight - minWeight || 1;
    return height - padding.bottom - ((weight - minWeight) / weightRange) * (height - padding.top - padding.bottom);
  };
  
  let closestIndex = -1;
  let minDistance = Infinity;
  
  weights.forEach((record, index) => {
    const pointX = getX(index);
    const pointY = getY(record.weight);
    const distance = Math.sqrt(Math.pow(x - pointX, 2) + Math.pow(y - pointY, 2));
    
    if (distance < minDistance && distance < 30) {
      minDistance = distance;
      closestIndex = index;
    }
  });
  
  if (closestIndex >= 0) {
    showWeightTooltip(weights[closestIndex], closestIndex, weights.length, getX, getY, canvas);
  }
}

function showWeightTooltip(record, index, totalPoints, getX, getY, canvas) {
  // Удаляем старый тултип
  const existingTooltip = document.querySelector('.weight-tooltip');
  if (existingTooltip) existingTooltip.remove();
  
  const date = new Date(record.date);
  const dateStr = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  const weight = record.weight.toFixed(1);
  
  const x = getX(index);
  const y = getY(record.weight);
  
  // Создаём тултип
  const tooltip = document.createElement('div');
  tooltip.className = 'weight-tooltip';
  tooltip.innerHTML = `
    <div style="position: absolute; left: ${x}px; top: ${y - 70}px; background: #1e2737; border-radius: 8px; padding: 8px 12px; text-align: center; transform: translateX(-50%); box-shadow: 0 4px 12px rgba(0,0,0,0.4); z-index: 100;">
      <div style="font-size: 18px; font-weight: 700; color: white;">${weight}</div>
      <div style="font-size: 10px; color: #5a6370; text-transform: uppercase;">${dateStr}</div>
      <div style="position: absolute; bottom: -6px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 6px solid #1e2737;"></div>
    </div>
  `;
  
  canvas.parentElement.style.position = 'relative';
  canvas.parentElement.appendChild(tooltip);
  
  // Рисуем активную точку
  const ctx = canvas.getContext('2d');
  
  // Пунктирные линии
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  
  // Вертикальная линия
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, canvas.height - 30);
  ctx.stroke();
  
  // Горизонтальная линия
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(canvas.width - 20, y);
  ctx.stroke();
  
  ctx.setLineDash([]);
  
  // Белый кружок
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function renderProfile() {
  if (!appState.userData) {
    return `
      <section class="screen stack-lg">
        <div>
          <h1 class="title">Профиль</h1>
          <p class="subtitle">Пройдите онбординг чтобы настроить профиль</p>
        </div>
        <button class="btn btn-primary" data-nav="home">На главную</button>
      </section>
    `;
  }
  const user = appState.userData;
  const currentTheme = loadTheme();

  const avatarLetter = (user?.nickname || "П")[0].toUpperCase();

  const ACTIVITY_OPTIONS = [
    { value: 1.2, label: "Минимальная (сидячий образ жизни)" },
    { value: 1.375, label: "Лёгкая (1–2 тренировки)" },
    { value: 1.55, label: "Средняя (3–5 тренировок)" },
    { value: 1.725, label: "Высокая (6–7 тренировок)" },
    { value: 1.9, label: "Очень высокая (спортсмен)" },
  ];

  const GOAL_OPTIONS = [
    { value: "lose", label: "Похудение" },
    { value: "maintain", label: "Поддержание" },
    { value: "gain", label: "Набор массы" },
  ];

  return `
    <section class="screen stack-lg">
      <div class="profile-header">
        <h1 class="title">Профиль</h1>
        <div class="header-actions">
          <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
          <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
          <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
        </div>
      </div>

      <div class="card user-card">
        <div class="theme-toggle">
          <button class="theme-btn ${currentTheme === 'light' ? 'active' : ''}" data-theme="light">🌞</button>
          <button class="theme-btn ${currentTheme === 'dark' ? 'active' : ''}" data-theme="dark">🌙</button>
        </div>
        <div class="user-avatar">${avatarLetter}</div>
        <div class="user-name">${escapeHtml(user?.nickname || "Гость")}</div>
      </div>

      <div class="section-label">ПРИВАТНОСТЬ</div>
      <div class="card privacy-card">
        <div class="privacy-title">Участвовать в рейтинге</div>
        <div class="privacy-desc">Ваш никнейм и баллы будут видны другим пользователям. Отключите, чтобы стать невидимкой (награды лиги будут недоступны).</div>
        <div class="toggle ${user?.inRating ? 'active' : ''}" data-privacy-toggle="1" style="align-self: flex-end; margin-top: 8px;">
          <span class="toggle-slider"></span>
        </div>
      </div>

      <div class="section-label">ПРОФИЛЬ</div>
      <div class="card">
        <div class="profile-row">
          <span class="field-label">Стартовый вес</span>
          <span class="field-value"><strong>${user?.startWeight || 0}</strong></span>
          <span class="field-unit">кг</span>
        </div>
        <div class="divider"></div>
        <div class="profile-row">
          <span class="field-label">Текущий вес</span>
          <input type="number" class="profile-input" data-profile-field="weight" value="${user?.weight || 0}" step="0.1" min="30" max="200" />
          <span class="field-unit">кг</span>
        </div>
        <div class="divider"></div>
        <div class="profile-row">
          <span class="field-label">Желаемый вес</span>
          <input type="number" class="profile-input" data-profile-field="targetWeight" value="${user?.targetWeight || 0}" step="0.1" min="30" max="200" />
          <span class="field-unit">кг</span>
        </div>
        <div class="divider"></div>
        <div class="profile-row">
          <span class="field-label">Рост</span>
          <input type="number" class="profile-input" data-profile-field="height" value="${user?.height || 0}" min="140" max="230" />
          <span class="field-unit">см</span>
        </div>
        <div class="divider"></div>
        <div class="profile-row">
          <span class="field-label">Возраст</span>
          <input type="number" class="profile-input" data-profile-field="age" value="${user?.age || 0}" min="13" max="100" />
          <span class="field-unit">лет</span>
        </div>
      </div>

      <div class="section-label">ПОЛ</div>
      <div class="card panel row-between">
        <span class="field-label">Ваш пол</span>
        <div class="gender-buttons">
          <button class="gender-btn ${user?.gender === "M" ? "active" : ""}" data-gender="M">М</button>
          <button class="gender-btn ${user?.gender === "F" ? "active" : ""}" data-gender="F">Ж</button>
        </div>
      </div>

      <div class="section-label">ВАША ЦЕЛЬ</div>
      <div class="card panel">
        <div class="profile-choice-group">
          <button class="profile-choice-btn ${user?.goal === 'lose' ? 'active' : ''}" data-set-goal="lose">Похудение</button>
          <button class="profile-choice-btn ${user?.goal === 'maintain' ? 'active' : ''}" data-set-goal="maintain">Поддержание</button>
          <button class="profile-choice-btn ${user?.goal === 'gain' ? 'active' : ''}" data-set-goal="gain">Набор массы</button>
        </div>
      </div>

      <div class="section-label">АКТИВНОСТЬ</div>
      <div class="card panel">
        <div class="profile-choice-group">
          <button class="profile-choice-btn ${user?.activity === 1.2 ? 'active' : ''}" data-set-activity="1.2">Минимальная</button>
          <button class="profile-choice-btn ${user?.activity === 1.375 ? 'active' : ''}" data-set-activity="1.375">Лёгкая</button>
          <button class="profile-choice-btn ${user?.activity === 1.55 ? 'active' : ''}" data-set-activity="1.55">Средняя</button>
          <button class="profile-choice-btn ${user?.activity === 1.725 ? 'active' : ''}" data-set-activity="1.725">Высокая</button>
          <button class="profile-choice-btn ${user?.activity === 1.9 ? 'active' : ''}" data-set-activity="1.9">Очень высокая</button>
        </div>
      </div>

      <div class="section-label">ДНЕВНАЯ ЦЕЛЬ</div>
      <div class="card panel row-between">
        <span class="field-label">Цель</span>
        <div class="calorie-input">
          <input type="number" class="calorie-value" data-calories value="${user?.dailyCalories || 0}" />
          <span class="field-unit">ККАЛ</span>
        </div>
      </div>
      <button class="btn btn-calculate" data-calculate-formula>✨ РАССЧИТАТЬ ФОРМУЛОЙ ✨</button>

      <div class="section-label">ПРАВОВАЯ ИНФОРМАЦИЯ</div>
      <div class="card">
        <div class="legal-row" data-legal="privacy">
          <span>Политика конфиденциальности</span>
          <span class="arrow">↗</span>
        </div>
        <div class="divider"></div>
        <div class="legal-row" data-legal="terms">
          <span>Условия использования</span>
          <span class="arrow">↗</span>
        </div>
        <div class="divider"></div>
        <div class="legal-row delete-row" data-delete-account>
          <span>🗑 Удалить аккаунт</span>
          <span class="arrow">→</span>
        </div>
      </div>
    </section>
  `;
}

function renderPremium() {
  const user = appState.userData;
  const isActive = user?.premium && user.premiumDaysLeft > 0;
  const expiresOn = user?.premiumExpiresOn ? new Date(user.premiumExpiresOn).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" }) : null;
  
  const html = `
    <section class="screen stack-lg">
      <div class="header">
        <div class="header-content">
          <h1 class="title">Подписка</h1>
          <div class="header-actions">
            <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
            <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
            <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
          </div>
        </div>
      </div>

      <div class="card panel premium-card">
        <div class="premium-header">
          <div class="premium-icon">💎</div>
          <div class="premium-info">
            <div class="premium-title">EathWM Premium</div>
            <p class="premium-subtitle">ПИТАЙТЕСЬ ОСОЗНАННО С ИИ</p>
          </div>
        </div>
        <div class="status-block">
          <div class="status-label">СТАТУС</div>
          <div class="status-value ${isActive ? "active" : "inactive"}">
            ${isActive ? `✓ Активна до ${expiresOn}` : "✗ Не активна"}
          </div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab active" data-set-premium-tab="stars"><span>⭐</span> STARS</button>
        <button class="tab" data-set-premium-tab="ton"><span>💎</span> TON</button>
      </div>

      <div class="tariff-list" id="tariffList"></div>

      <button class="promo-code-btn" data-open-promo="1">У МЕНЯ ЕСТЬ ПРОМОКОД</button>

      <div class="card panel referral-card">
        <div class="referral-title">Пригласи друга и получи</div>
        <p class="referral-desc"><span class="referral-bonus">3 дня Premium + 150 EatCoin!</span></p>
        <button class="referral-btn" data-invite-friend="1">
          <span class="referral-btn-icon">🎁</span>
          <span class="referral-btn-text">ПРИГЛАСИТЬ ДРУГА</span>
        </button>
      </div>

      <button class="btn btn-ghost" data-go-screen="home">Назад</button>
    </section>
  `;

  setTimeout(() => {
    document.querySelectorAll("[data-set-premium-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        renderTariffs(btn.dataset.setPremiumTab);
      });
    });
    renderTariffs('stars');
  }, 0);

  return html;
}

function renderEarn() {
  const user = appState.userData;
  const completedQuests = user?.quests?.filter(q => q.completed).map(q => q.id) || [];
  
  const QUESTS = [
    { id: "q1", icon: "🍳", title: "Завтрак чемпиона", desc: "До 11:00", points: 3 },
    { id: "q2", icon: "🥗", title: "Обед вовремя", desc: "12:00–16:00", points: 3 },
    { id: "q3", icon: "🍵", title: "Лёгкий ужин", desc: "18:00–22:00", points: 3 },
    { id: "q4", icon: "💧", title: "Гидратация", desc: "4+ стакана", points: 2 },
    { id: "q5", icon: "🥦", title: "Витаминный заряд", desc: "Фрукт или овощ", points: 3 },
    { id: "q6", icon: "💪", title: "Сила белка", desc: "80г белка", points: 4 },
    { id: "q7", icon: "⚖️", title: "Контроль веса", desc: "Взвесься сегодня", points: 2 },
    { id: "q8", icon: "🎯", title: "В яблочко", desc: "Попади в норму калорий", points: 5 },
  ];

  return `
    <section class="screen stack-lg">
      <div class="header">
        <div class="header-content">
          <h1 class="title">Заработок</h1>
          <div class="header-actions">
            <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
            <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
            <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
          </div>
        </div>
      </div>

      <div class="card panel wallet-card">
        <div class="wallet-content">
          <div class="wallet-icon">🪙</div>
          <div class="wallet-info">
            <div class="wallet-label">БАЛАНС</div>
            <div class="wallet-balance">${user?.eatCoins || 0} EatCoin</div>
          </div>
        </div>
        ${user?.walletAddress 
          ? `<button class="wallet-btn wallet-connected-btn" onclick="handleDisconnectWallet()">
               <span class="wallet-address">${user.walletAddress.slice(0, 4)}...${user.walletAddress.slice(-4)}</span>
               <span class="wallet-disconnect-text">Отключить</span>
             </button>`
          : `<button class="wallet-btn" onclick="handleConnectWallet()">Подключить Wallet</button>`
        }
      </div>

      <div class="nav-buttons">
        <button class="nav-btn" data-go-screen="leaderboard">
          <span class="nav-btn-icon">🏆</span>
          <span class="nav-btn-label">ЛИДЕРБОРД</span>
        </button>
        <button class="nav-btn" data-go-friends="1">
          <span class="nav-btn-icon">👥</span>
          <span class="nav-btn-label">ДРУЗЬЯ</span>
        </button>
        <button class="nav-btn" data-go-screen="shop">
          <span class="nav-btn-icon">🛍</span>
          <span class="nav-btn-label">МАГАЗИН</span>
        </button>
      </div>

      <div class="card panel banner" data-open-wheel="1">
        <div class="banner-content">
          <div class="banner-text">
            <div class="banner-title">ИСПЫТАЙ УДАЧУ</div>
            <p class="banner-subtitle">Крути колесо и выигрывай призы</p>
          </div>
          <div class="banner-arrow">→</div>
        </div>
      </div>

      <div class="tabs">
        <button type="button" class="tab active">ЗАДАНИЯ</button>
        <button type="button" class="tab" data-go-screen="achievements">ДОСТИЖЕНИЯ</button>
      </div>

      <div class="quest-list">
        ${QUESTS.map(q => {
          const completed = completedQuests.includes(q.id);
          return `
            <div class="quest-item ${completed ? "completed" : ""}">
              <div class="quest-icon">${q.icon}</div>
              <div class="quest-info">
                <div class="quest-title">${q.title}</div>
                <p class="quest-desc">${q.desc}</p>
              </div>
              <div class="quest-points">+${q.points}</div>
            </div>
          `;
        }).join("")}
      </div>

      <button class="btn btn-ghost" data-go-screen="home">Назад</button>
    </section>
  `;
}

function renderFriends() {
  const user = appState.userData;
  const friendsTab = appState.friendsTab || 'myCircle';
  const friendsData = appState.friendsData || { friends: [], events: [], count: 0 };
  const searchQuery = appState.friendsSearchQuery || '';
  const searchResult = appState.friendsSearchResult;

  return `
    <section class="screen stack-lg friends-screen">
      <div class="header">
        <h1 class="title">Друзья</h1>
        <div class="header-actions">
          <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
          <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
          <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab ${friendsTab === 'myCircle' ? 'active' : ''}" data-friends-tab="myCircle">МОЙ КРУГ</button>
        <button class="tab ${friendsTab === 'events' ? 'active' : ''}" data-friends-tab="events">СОБЫТИЯ</button>
      </div>

      <div class="friends-content">
        ${friendsTab === 'myCircle' ? `
          <div class="friends-search-card card panel">
            <div class="friends-search-input-wrapper">
              <input type="text" class="friends-search-input" id="friends-search-input" placeholder="Введите @username" value="${searchQuery}" />
              <button class="friends-search-btn" data-friends-search="1">🔍</button>
            </div>
          </div>

          <div class="card panel invite-friends-card" data-invite-friends="1">
            <div class="invite-friends-content">
              <div class="invite-friends-icon">🎁</div>
              <div class="invite-friends-info">
                <div class="invite-friends-title">ПРИГЛАСИТЬ ДРУЗЕЙ</div>
                <div class="invite-friends-subtitle">3 ДНЯ PREMIUM + 150 EATCOIN</div>
              </div>
              <div class="invite-friends-arrow">→</div>
            </div>
          </div>

          <div class="friends-list-header">
            <span class="friends-count-label">ТВОИ ДРУЗЬЯ (${friendsData.count})</span>
          </div>

          ${friendsData.count === 0 ? `
            <div class="friends-empty-state">
              <div class="friends-empty-text">Друзей пока нет. Пригласите первого!</div>
            </div>
          ` : `
            <div class="friends-list">
              ${friendsData.friends.map(friend => `
                <div class="friend-card">
                  <div class="friend-avatar">${friend.nickname.charAt(0).toUpperCase()}</div>
                  <div class="friend-info">
                    <div class="friend-nickname">${escapeHtml(friend.nickname)}</div>
                    <div class="friend-added">${formatDate(friend.addedAt)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        ` : `
          <div class="events-empty-state">
            ${friendsData.events.length === 0 ? `
              <div class="events-icon">🪄</div>
              <div class="events-title">СОБЫТИЯ</div>
              <div class="events-subtitle">Событий пока нет. Добавьте друзей!</div>
            ` : `
              <div class="events-list">
                ${friendsData.events.map(event => `
                  <div class="event-card">
                    <div class="event-text">${event.text}</div>
                    <div class="event-date">${formatDate(event.date)}</div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        `}
      </div>

      <button class="btn btn-ghost" data-go-screen="home">Назад</button>
    </section>
  `;
}

function renderShop() {
  const user = appState.userData;
  const eatCoins = user?.eatCoins || 0;

  return `
    <section class="screen stack-lg">
      <div class="header">
        <div class="header-content">
          <h1 class="title">Магазин</h1>
          <div class="header-actions">
            <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
            <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
            <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
          </div>
        </div>
      </div>

      <div class="card panel shop-balance-card">
        <div class="shop-balance-label">ВАШ БАЛАНС</div>
        <div class="shop-balance-amount">
          <span class="shop-coin-icon">🪙</span>
          ${eatCoins}
        </div>
        <div class="shop-balance-subtitle">Обменяй монеты на бонусы</div>
      </div>

      <div class="shop-section">
        <h2 class="shop-section-title">ИИ Услуги ✨</h2>
        <div class="shop-card ai-analysis-card">
          <div class="shop-card-icon-wrapper ai-icon-bg">
            <span class="shop-card-icon">🪄</span>
          </div>
          <div class="shop-card-content">
            <div class="shop-card-title">Глубокий анализ</div>
            <div class="shop-card-desc">ПЕРСОНАЛЬНЫЙ РАЗБОР ПРИВЫЧЕК И ПАТТЕРНОВ ПИТАНИЯ</div>
            <div class="shop-card-footer">
              <span class="shop-card-subtitle">ОТЧЕТ ЗА 14 ДНЕЙ</span>
              <button class="shop-buy-btn" data-shop-item="ai_analysis">100 🪙</button>
            </div>
          </div>
        </div>
      </div>

      <div class="shop-section">
        <h2 class="shop-section-title">Полезные бонусы</h2>
        <div class="shop-grid-2">
          <div class="shop-card freeze-card">
            <div class="shop-card-icon-wrapper freeze-icon-bg">
              <span class="shop-card-icon">❄️</span>
              <span class="shop-badge">x0</span>
            </div>
            <div class="shop-card-content">
              <div class="shop-card-title">Заморозка</div>
              <div class="shop-card-desc">Сохранит стрик если забудешь записать еду</div>
              <button class="shop-buy-btn" data-shop-item="freeze">250 🪙</button>
            </div>
          </div>

          <div class="shop-card booster-card">
            <div class="shop-card-icon-wrapper booster-icon-bg">
              <span class="shop-card-icon">🪄</span>
            </div>
            <div class="shop-card-content">
              <div class="shop-card-title">Бустер х2</div>
              <div class="shop-card-desc">Удвоение наград на 24 часа</div>
              <button class="shop-buy-btn" data-shop-item="booster">30 🪙</button>
            </div>
          </div>
        </div>
      </div>

      <div class="shop-section">
        <h2 class="shop-section-title">Пополнить баланс ⭐</h2>
        <div class="shop-coins-list">
          <div class="shop-coin-package package-blue">
            <div class="shop-package-amount">
              <span class="shop-coin-icon">🪙</span>
              500 EatCoins
            </div>
            <div class="shop-package-label">ПОПОЛНЕНИЕ БАЛАНСА</div>
            <button class="shop-stars-btn" data-stars-amount="29">КУПИТЬ 29 ⭐</button>
          </div>

          <div class="shop-coin-package package-purple">
            <span class="shop-package-badge">+10%</span>
            <div class="shop-package-amount">
              <span class="shop-coin-icon">🪙</span>
              1500 EatCoins
            </div>
            <div class="shop-package-label">ПОПОЛНЕНИЕ БАЛАНСА</div>
            <button class="shop-stars-btn" data-stars-amount="75">КУПИТЬ 75 ⭐</button>
          </div>

          <div class="shop-coin-package package-orange">
            <span class="shop-package-badge">+25%</span>
            <div class="shop-package-amount">
              <span class="shop-coin-icon">🪙</span>
              5000 EatCoins
            </div>
            <div class="shop-package-label">ПОПОЛНЕНИЕ БАЛАНСА</div>
            <button class="shop-stars-btn" data-stars-amount="199">КУПИТЬ 199 ⭐</button>
          </div>
        </div>
      </div>

      <div class="shop-section">
        <h2 class="shop-section-title">Premium Доступ</h2>
        <div class="shop-premium-list">
          <div class="shop-premium-card">
            <div class="shop-premium-title">1 Месяц</div>
            <button class="shop-premium-btn" data-shop-item="premium_1m">КУПИТЬ ЗА 2500 🪙</button>
          </div>

          <div class="shop-premium-card">
            <span class="shop-discount-badge">-13%</span>
            <div class="shop-premium-title">3 Месяца</div>
            <button class="shop-premium-btn" data-shop-item="premium_3m">КУПИТЬ ЗА 6500 🪙</button>
          </div>

          <div class="shop-premium-card recommended">
            <span class="shop-discount-badge">-20%</span>
            <span class="shop-recommended-badge">СОВЕТУЕМ</span>
            <div class="shop-premium-title">6 Месяцев</div>
            <button class="shop-premium-btn" data-shop-item="premium_6m">КУПИТЬ ЗА 10000 🪙</button>
          </div>
        </div>
      </div>

      <button class="btn btn-ghost" data-go-screen="home">Назад</button>
    </section>
  `;
}

function renderLeaderboard() {
  const user = appState.userData;
  const leaderboardData = appState.leaderboardData || { players: [], myPosition: null, myExp: 0, hallOfFame: [], myMultiplier: 1, myLeagueName: 'БРОНЗА' };
  const activeLeague = appState.activeLeague || 'bronze';
  const activeTab = appState.leaderboardTab || 'league';
  const rewardsModalOpen = appState.rewardsModalOpen || false;

  const leagueNames = {
    bronze: 'БРОНЗА',
    silver: 'СЕРЕБРО',
    gold: 'ЗОЛОТО',
    platinum: 'ПЛАТИНА',
    diamond: 'АЛМАЗ'
  };

  const leagueColors = {
    bronze: 'linear-gradient(135deg, #b45309 0%, #78350f 100%)',
    silver: 'linear-gradient(135deg, #6b7280 0%, #374151 100%)',
    gold: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
    platinum: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    diamond: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
  };

  const leagueMultipliers = {
    bronze: 'X1',
    silver: 'X2',
    gold: 'X5',
    platinum: 'X10',
    diamond: 'X20'
  };

  const getLeagueByExp = (exp) => {
    if (exp >= 10000) return 'diamond';
    if (exp >= 6000) return 'platinum';
    if (exp >= 3000) return 'gold';
    if (exp >= 1000) return 'silver';
    return 'bronze';
  };

  const getPlaceIcon = (position) => {
    if (position === 1) return '🥇';
    if (position === 2) return '🥈';
    if (position === 3) return '🥉';
    return position;
  };

  const getAvatarColor = (position) => {
    if (position === 1) return '#fbbf24';
    if (position === 2) return '#94a3b8';
    if (position === 3) return '#b45309';
    return 'var(--bg)';
  };

  const getTimeToEndOfWeek = () => {
    const now = new Date();
    const endOfWeek = new Date();
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
    endOfWeek.setHours(23, 59, 59);
    const diff = endOfWeek - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days + 'd ' + hours + 'h';
  };

  const getSeasonEnd = () => {
    const now = new Date();
    const seasonEnd = new Date();
    seasonEnd.setDate(now.getDate() + (7 - now.getDay()) + 7);
    seasonEnd.setHours(23, 59, 59);
    const diff = seasonEnd - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days + 'd ' + hours + 'h';
  };

  const getRewardForPlace = (place, league) => {
    const rewards = {
      bronze: [1000, 500, 500, 100, 100, 100, 100, 100, 100, 100],
      silver: [2000, 1000, 1000, 200, 200, 200, 200, 200, 200, 200],
      gold: [5000, 2500, 2500, 500, 500, 500, 500, 500, 500, 500],
      platinum: [10000, 5000, 5000, 1000, 1000, 1000, 1000, 1000, 1000, 1000],
      diamond: [20000, 10000, 10000, 2000, 2000, 2000, 2000, 2000, 2000, 2000]
    };
    return rewards[league]?.[place - 1] || 0;
  };

  return `
    <section class="screen stack-lg">
      <div class="header">
        <div class="header-content">
          <h1 class="title">Лидерборд</h1>
          <div class="header-actions">
            <button class="btn icon-btn" data-page="premium" data-go-premium="1">💎</button>
            <button class="btn icon-btn" data-page="earn" data-go-earn="1">⭐</button>
            <button class="btn icon-btn" data-page="profile" data-go-screen="profile">⚙️</button>
          </div>
        </div>
      </div>

      <div class="leaderboard-timer-card" data-show-rewards="1">
        <div class="leaderboard-timer-content">
          <span class="leaderboard-timer-label">⏱ КОНЕЦ ЭТАПА</span>
          <span class="leaderboard-timer-value" style="color: #4ade80;">${getTimeToEndOfWeek()}</span>
        </div>
        <span class="leaderboard-timer-rewards">НАГРАДЫ ›</span>
      </div>

      <div class="leaderboard-tabs">
        <button class="leaderboard-tab ${activeTab === 'league' ? 'active' : ''}" data-leaderboard-tab="league">ЛИГА</button>
        <button class="leaderboard-tab ${activeTab === 'hall' ? 'active' : ''}" data-leaderboard-tab="hall">ЗАЛ СЛАВЫ</button>
      </div>

      ${activeTab === 'league' ? `
        <div class="leaderboard-leagues-scroll">
          ${Object.entries(leagueNames).map(([key, name]) => {
            const isActive = activeLeague === key;
            return `
              <button class="leaderboard-league-btn ${isActive ? 'active' : ''}" data-league="${key}">
                ${name}
              </button>
            `;
          }).join('')}
        </div>

        <div class="leaderboard-list">
          ${leaderboardData.players.length === 0 ? `
            <div class="leaderboard-empty-state">
              <div class="leaderboard-empty-icon">🏆</div>
              <div class="leaderboard-empty-text">СПИСОК ПУСТ</div>
            </div>
          ` : `
            ${leaderboardData.players.map(player => `
              <div class="leaderboard-player-card ${player.isMe ? 'is-me' : ''}">
                <div class="leaderboard-position">${getPlaceIcon(player.position)}</div>
                <div class="leaderboard-avatar" style="background: ${getAvatarColor(player.position)}">
                  ${player.nickname.charAt(0).toUpperCase()}
                </div>
                <div class="leaderboard-info">
                  <div class="leaderboard-nickname">
                    ${escapeHtml(player.nickname)}
                    ${player.premium ? '<span class="leaderboard-premium-icon">⭐</span>' : ''}
                  </div>
                  <div class="leaderboard-league">${leagueNames[getLeagueByExp(player.exp)]}</div>
                </div>
                <div class="leaderboard-stats">
                  <div class="leaderboard-exp">${player.exp}</div>
                  ${player.reward > 0 ? `<div class="leaderboard-reward">+${player.reward} 🪙</div>` : ''}
                </div>
              </div>
            `).join('')}
          `}
        </div>
      ` : `
        <div class="leaderboard-hall-of-fame">
          ${leaderboardData.hallOfFame && leaderboardData.hallOfFame.length > 0 ? `
            ${leaderboardData.hallOfFame.map(player => `
              <div class="leaderboard-player-card ${player.isMe ? 'is-me' : ''}">
                <div class="leaderboard-position">${getPlaceIcon(player.position)}</div>
                <div class="leaderboard-avatar" style="background: ${getAvatarColor(player.position)}">
                  ${player.nickname.charAt(0).toUpperCase()}
                </div>
                <div class="leaderboard-info">
                  <div class="leaderboard-nickname">
                    ${escapeHtml(player.nickname)}
                    ${player.premium ? '<span class="leaderboard-premium-icon">⭐</span>' : ''}
                  </div>
                </div>
                <div class="leaderboard-stats">
                  <div class="leaderboard-streak">
                    <span class="fire-icon">🔥</span>
                    <span class="streak-value">${player.streak}</span>
                    <span class="streak-label">ДНЕЙ</span>
                  </div>
                </div>
              </div>
            `).join('')}
          ` : `
            <div class="leaderboard-empty-state">
              <div class="leaderboard-empty-text">Зал славы пока пуст</div>
            </div>
          `}
        </div>
      `}

      <button class="btn btn-ghost" data-go-screen="home">Назад</button>

      ${rewardsModalOpen ? `
        <div class="rewards-modal-backdrop" data-close-rewards="1">
          <div class="rewards-modal">
            <div class="rewards-modal-header">
              <h2 class="rewards-modal-title">Награды сезона</h2>
              <button class="rewards-modal-close" data-close-rewards="1">×</button>
            </div>
            
            <div class="rewards-multiplier">
              МНОЖИТЕЛЬ ${leaderboardData.myLeagueName || 'БРОНЗА'}: <span style="color: #4ade80;">X${leaderboardData.myMultiplier || 1}</span>
            </div>

            <div class="rewards-timers">
              <div class="rewards-timer">
                <span class="rewards-timer-label">КОНЕЦ ЭТАПА</span>
                <span class="rewards-timer-value">${getTimeToEndOfWeek()}</span>
              </div>
              <div class="rewards-timer">
                <span class="rewards-timer-label">КОНЕЦ СЕЗОНА</span>
                <span class="rewards-timer-value">${getSeasonEnd()}</span>
              </div>
            </div>

            <div class="rewards-promo-text">ТОП-20% ИГРОКОВ ПЕРЕЙДУТ В ЛИГУ ВЫШЕ!</div>

            <div class="rewards-leagues-scroll">
              ${Object.entries(leagueNames).map(([key, name]) => `
                <div class="rewards-league-card" style="background: ${leagueColors[key]}">
                  <div class="rewards-league-header">
                    <span class="rewards-league-name">${name}</span>
                    <span class="rewards-league-multiplier">${leagueMultipliers[key]}</span>
                  </div>
                  <div class="rewards-league-prizes">
                    <div class="rewards-prize-row">
                      <span class="rewards-prize-place">🥇 1 место</span>
                      <span class="rewards-prize-amount">${getRewardForPlace(1, key)} 🪙</span>
                    </div>
                    <div class="rewards-prize-row">
                      <span class="rewards-prize-place">🥈 2-3 место</span>
                      <span class="rewards-prize-amount">${getRewardForPlace(2, key)} 🪙</span>
                    </div>
                    <div class="rewards-prize-row">
                      <span class="rewards-prize-place">🥉 4-10 место</span>
                      <span class="rewards-prize-amount">${getRewardForPlace(4, key)} 🪙</span>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}
    </section>
  `;
}

function attachEvents() {
  console.log('[attachEvents] Вызов, navDelegateAttached:', appState.navDelegateAttached);
  // Делегирование событий для навигации — вешаем один раз на document
  if (!appState.navDelegateAttached) {
    console.log('[attachEvents] Добавляю обработчик кликов на document');
    document.addEventListener('click', async (e) => {
      // Игнорируем клики по textarea и input чтобы не сбрасывать фокус
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
        return;
      }

      // Глобальная проверка - если модалка только что закрыта, игнорируем все клики
      if (e._manualClosed) {
        console.log('[manual-DEBUG] Клик проигнорирован, e._manualClosed=true');
        return;
      }

      // ПЕРЕД ВСЕМ остальным - проверяем закрытие manual модалки!
      const closeManualBtn = e.target.closest('[data-close-manual="1"]');
      if (closeManualBtn) {
        e._manualClosed = true;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        // Проверяем сколько модалок в DOM
        const allModals = document.querySelectorAll('[data-manual-modal]');
        console.log('[manual-close] НАЙДЕНО модалок в DOM:', allModals.length);
        console.log('[manual-close] manualModalOpen:', appState.manualModalOpen);
        
        // Удаляем ВСЕ модалки из DOM
        allModals.forEach((modal, idx) => {
          console.log('[manual-close] Удаляю модалку #', idx);
          modal.remove();
        });
        
        appState.manualModalOpen = false;
        appState.aiParseResult = null;
        appState.screen = "home";
        render();
        return;
      }

      // Обработчик для удаления блюда из избранного - ПЕРЕД всеми другими!
      const removeMealFavBtn = e.target.closest('[data-remove-meal-fav]');
      if (removeMealFavBtn) {
        const mealId = removeMealFavBtn.dataset.removeMealFav;
        console.log('[meal-fav] Клик по удалению, mealId:', mealId);
        handleRemoveMealFavorite(mealId);
        return;
      }

      // Обработчик для удаления рецепта из избранного - ПЕРЕД всеми другими!
      const favRecipeBtn = e.target.closest('[data-fav-recipe]');
      if (favRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipe-fav] Клик по удалению рецепта, recipeId:', favRecipeBtn.dataset.favRecipe);
        handleRemoveFavoriteRecipe(favRecipeBtn.dataset.favRecipe);
        return;
      }

      // DEBUG: Логируем каждый клик
      console.log('[attachEvents] Клик по элементу:', e.target.tagName, 'класс:', e.target.className);

      // Обработчик для закрытия рецепта (ПРОВЕРЯЕМ ПЕРЕД открытием!)
      const closeRecipeBtn = e.target.closest('[data-close-recipe]');
      if (closeRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipe] Закрытие рецепта');
        appState.selectedRecipeId = null;
        render();
        return;
      }

      // === ОБРАБОТЧИКИ СПИСКА ПОКУПОК ===
      const addShoppingBtn = e.target.closest('[data-add-shopping]');
      if (addShoppingBtn) {
        const shoppingInput = document.getElementById('shopping-input');
        const ingredient = shoppingInput?.value?.trim();
        if (ingredient) {
          handleAddShopping(ingredient);
          shoppingInput.value = '';
        }
        return;
      }

      const sendShoppingBtn = e.target.closest('[data-send-shopping]');
      if (sendShoppingBtn) {
        handleSendShopping();
        return;
      }

      const clearShoppingBtn = e.target.closest('[data-clear-shopping]');
      if (clearShoppingBtn) {
        handleClearShopping();
        return;
      }

      const removeShoppingBtn = e.target.closest('[data-remove-shopping]');
      if (removeShoppingBtn) {
        handleDeleteShopping(removeShoppingBtn.dataset.removeShopping);
        return;
      }

      const checkShoppingBtn = e.target.closest('[data-check-shopping]');
      if (checkShoppingBtn) {
        handleToggleShopping(checkShoppingBtn.dataset.checkShopping);
        return;
      }

      // === ОБРАБОТЧИКИ СПИСКА ПОКУПОК ===
      const skAddShoppingBtn = e.target.closest('[data-add-shopping]');
      if (skAddShoppingBtn) {
        const shoppingInput = document.getElementById('shopping-input');
        const ingredient = shoppingInput?.value?.trim();
        if (ingredient) {
          handleAddShopping(ingredient);
          shoppingInput.value = '';
        }
        return;
      }

      const skSendShoppingBtn = e.target.closest('[data-send-shopping]');
      if (skSendShoppingBtn) {
        handleSendShopping();
        return;
      }

      const skClearShoppingBtn = e.target.closest('[data-clear-shopping]');
      if (skClearShoppingBtn) {
        handleClearShopping();
        return;
      }

      const skRemoveShoppingBtn = e.target.closest('[data-remove-shopping]');
      if (skRemoveShoppingBtn) {
        handleDeleteShopping(skRemoveShoppingBtn.dataset.removeShopping);
        return;
      }

      const skCheckShoppingBtn = e.target.closest('[data-check-shopping]');
      if (skCheckShoppingBtn) {
        handleToggleShopping(skCheckShoppingBtn.dataset.checkShopping);
        return;
      }

      // Обработчик для Smart Kitchen (ПРОВЕРЯЕМ ПЕРЕД рецептами!)
      const openSmartKitchenBtn = e.target.closest('[data-open-smart-kitchen]');
      if (openSmartKitchenBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[smart-kitchen] Открытие модала, текущее состояние:', appState.smartKitchenModalOpen);
        appState.smartKitchenModalOpen = true;
        console.log('[smart-kitchen] Состояние после установки:', appState.smartKitchenModalOpen);
        console.log('[smart-kitchen] lastSmartKitchenModalOpen:', appState.lastSmartKitchenModalOpen);
        render();
        return;
      }

      // Обработчик для закрытия Smart Kitchen
      const closeSmartKitchenBtn = e.target.closest('[data-close-smart-kitchen]');
      if (closeSmartKitchenBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[smart-kitchen] Закрытие модала');
        appState.smartKitchenModalOpen = false;
        appState.smartKitchenRecipes = [];
        appState.lastSmartKitchenRecipes = [];
        render();
        return;
      }

      // === ОБРАБОТЧИКИ ДЕТАЛЬНОГО ЭКРАНА РЕЦЕПТА ===

      // Обработчик для кнопки лайка в карточке рецепта
      const skFavToggleBtn = e.target.closest('[data-sk-fav-toggle]');
      if (skFavToggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        const recipeIdx = parseInt(skFavToggleBtn.dataset.skFavToggle);
        const recipe = appState.smartKitchenRecipes[recipeIdx];
        if (recipe) {
          console.log('[sk-fav] Toggle favorite for:', recipe.name);
          handleAddAiRecipeToFavorite(recipe);
          // Визуально переключаем иконку
          const svg = skFavToggleBtn.querySelector('svg');
          if (svg) {
            const path = svg.querySelector('path');
            const currentFill = svg.getAttribute('fill');
            if (currentFill === 'none' || !currentFill) {
              svg.setAttribute('fill', '#ef4444');
              svg.querySelector('path').setAttribute('stroke', '#ef4444');
            } else {
              svg.setAttribute('fill', 'none');
              svg.querySelector('path').setAttribute('stroke', '#8a95a8');
            }
          }
        }
        return;
      }

      // Открытие детального рецепта по клику на карточку или кнопку "ЧИТАТЬ"
      const readRecipeBtn = e.target.closest('[data-read-recipe]') || e.target.closest('.sk-recipe-card');
      if (readRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        const idx = parseInt(readRecipeBtn.dataset.readRecipe || readRecipeBtn.closest('[data-read-recipe]')?.dataset.readRecipe);
        if (!isNaN(idx) && appState.smartKitchenRecipes[idx]) {
          console.log('[recipe-detail] Открытие рецепта:', idx);
          appState.selectedRecipeDetail = appState.smartKitchenRecipes[idx];
          appState.aiChefWorking = false;
          render();
        }
        return;
      }

      // Закрытие детального рецепта
      const closeRecipeDetailBtn = e.target.closest('[data-close-recipe-detail="1"]');
      if (closeRecipeDetailBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipe-detail] Закрытие');
        appState.selectedRecipeDetail = null;
        render();
        return;
      }

      // Добавление ингредиентов рецепта в список покупок
      const recipeShoppingBtn = e.target.closest('[data-recipe-shopping]');
      if (recipeShoppingBtn) {
        e.preventDefault();
        e.stopPropagation();
        const recipeName = recipeShoppingBtn.dataset.recipeShopping;
        const recipe = appState.selectedRecipeDetail || appState.smartKitchenRecipes.find(r => r.name === recipeName);
        if (recipe && recipe.ingredients) {
          let addedCount = 0;
          recipe.ingredients.forEach(ingredient => {
            const exists = appState.shoppingList?.some(item => item.text.toLowerCase() === ingredient.toLowerCase());
            if (!exists) {
              appState.shoppingList = [...(appState.shoppingList || []), {
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                text: ingredient,
                checked: false,
              }];
              addedCount++;
            }
          });
          saveShoppingList(appState.shoppingList);
          appState.selectedRecipeDetail = null;
          appState.recipesTab = 'shopping';
          appState.screen = 'recipes';
          render();
          notify(`${recipe.name}: добавлено ${addedCount} ингредиентов 🛒`);
        }
        return;
      }

      // === AI CHEF ОБРАБОТЧИКИ ===

      // Обработчик для кнопки избранного в детальном экране рецепта
      const recipeDetailFavBtn = e.target.closest('[data-recipe-detail-fav="1"]');
      if (recipeDetailFavBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (appState.selectedRecipeDetail) {
          handleAddAiRecipeToFavorite(appState.selectedRecipeDetail);
        }
        return;
      }

      const aiChefBtn = e.target.closest('[data-ai-chef]');
      if (aiChefBtn) {
        e.preventDefault();
        e.stopPropagation();
        const action = aiChefBtn.dataset.aiChef;
        const recipeIdx = parseInt(aiChefBtn.dataset.recipeIdx);
        const recipe = appState.smartKitchenRecipes[recipeIdx];
        if (recipe) {
          console.log('[ai-chef] Адаптация рецепта:', action, recipe.name);
          handleAiChefAdaptation(recipe, action);
        }
        return;
      }

      // Обработчики списка покупок перенесены в основной обработчик (см. строку ~4575)

      // Обработчик для выбора типа приёма пищи в Smart Kitchen (АВТО-ГЕНЕРАЦИЯ РЕЦЕПТА!)
      const mealTypeBtn = e.target.closest('[data-smart-kitchen-meal]');
      if (mealTypeBtn) {
        e.preventDefault();
        e.stopPropagation();
        const mealType = mealTypeBtn.dataset.smartKitchenMeal;
        console.log('[smart-kitchen] Выбор типа приёма пищи:', mealType);
        appState.smartKitchenMealType = mealType;

        // Автоматически генерируем рецепт через AI
        const textarea = document.getElementById('smart-kitchen-input');
        const products = textarea?.value?.trim() || '';

        // Если нет продуктов, показываем подсказку
        if (!products) {
          notify('Введите продукты перед генерацией рецепта');
          render();
          return;
        }

        // Вызываем генерацию рецепта через AI (асинхронно)
        (async () => {
          await generateAiRecipe(products, mealType);
        })();
        return;
      }

      // Обработчик для кнопки "Придумать рецепты"
      const generateRecipeBtn = e.target.closest('[data-smart-kitchen-generate]');
      if (generateRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[smart-kitchen] Генерация рецептов через кнопку');
        const textarea = document.getElementById('smart-kitchen-input');
        const products = textarea?.value?.trim() || '';

        if (!products) {
          notify('Введите продукты');
          return;
        }

        const mealType = appState.smartKitchenMealType || 'lunch';
        // Асинхронная генерация
        (async () => {
          await generateAiRecipe(products, mealType);
        })();
        return;
      }

      // Обработчик для добавления в избранное (ПРОВЕРЯЕМ ПЕРЕД открытием!)
      const favoriteRecipeBtn = e.target.closest('[data-favorite-recipe]');
      if (favoriteRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipe] Добавление в избранное, recipeId:', favoriteRecipeBtn.dataset.favoriteRecipe);
        handleFavoriteRecipe(favoriteRecipeBtn.dataset.favoriteRecipe);
        return;
      }

      // Обработчик для фильтрации рецептов по категории (ПРОВЕРЯЕМ ПЕРЕД открытием рецепта!)
      const recipeCategoryBtn = e.target.closest('[data-recipe-category]');
      if (recipeCategoryBtn) {
        e.preventDefault();
        e.stopPropagation();
        const category = recipeCategoryBtn.dataset.recipeCategory;
        console.log('[recipe-filter] Клик по категории:', category);
        console.log('[recipe-filter] Текущая категория:', appState.recipeCategory);
        console.log('[recipe-filter] Все рецепты:', appState.recipes.length);
        appState.recipeCategory = category === '' ? null : category;
        console.log('[recipe-filter] Новая категория:', appState.recipeCategory);
        const filtered = appState.recipeCategory 
          ? appState.recipes.filter(r => r.category === appState.recipeCategory)
          : appState.recipes;
        console.log('[recipe-filter] Отфильтровано:', filtered.length);
        render();
        return;
      }

      // Обработчик для табов рецептов (ПРОВЕРЯЕМ ПЕРЕД открытием рецепта!)
      const recipesTabBtn = e.target.closest('[data-recipes-tab]');
      if (recipesTabBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipes-tab] Клик по табу:', recipesTabBtn.dataset.recipesTab);
        appState.recipesTab = recipesTabBtn.dataset.recipesTab;
        // При переключении таба сбрасываем выбранный рецепт
        appState.selectedRecipeId = null;
        render();
        return;
      }

      // Обработчик для открытия рецепта из книги рецептов (всегда активен)
      const openRecipeBtn = e.target.closest('[data-open-recipe]');
      if (openRecipeBtn) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[recipe] Клик по рецепту, id:', openRecipeBtn.dataset.openRecipe);
        appState.selectedRecipeId = openRecipeBtn.dataset.openRecipe;
        console.log('[recipe] selectedRecipeId установлен в:', appState.selectedRecipeId);
        render();
        return;
      }

      // Баг 1: Не закрывать модалки при клике на карточку тренировки или внутри модалки деталей
      if (e.target.closest('.workout-history-card') || e.target.closest('.workout-detail-modal')) {
        return;
      }

      // Не вызывать render при клике внутри weigh модалки (кроме кнопок с data-атрибутами)
      if (e.target.closest('.weigh-modal') && !e.target.closest('[data-weigh-tab]') && !e.target.closest('[data-save-weigh]') && !e.target.closest('[data-close-weigh]')) {
        console.log('[click] Игнорируем клик внутри weigh-modal');
        return;
      }

      // Не вызывать render при клике внутри measure модалки (кроме кнопок с data-атрибутами)
      if (e.target.closest('.measure-modal') && !e.target.closest('[data-measure-tab]') && !e.target.closest('[data-save-measure]') && !e.target.closest('[data-close-measure]') && !e.target.closest('[data-delete-measure]')) {
        console.log('[click] Игнорируем клик внутри measure-modal');
        return;
      }

      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        appState.previousScreen = appState.screen;
        appState.screen = navBtn.dataset.nav;
        appState.activeHeaderPage = null;
        renderWithTransition();
        return;
      }
      
      const goScreenBtn = e.target.closest('[data-go-screen]');
      if (goScreenBtn) {
        const targetScreen = goScreenBtn.dataset.goScreen;
        if (targetScreen === 'achievements') {
          (async () => {
            try {
              appState.achievementTemplates = await apiJson('/api/achievements');
            } catch (err) {
              console.error(err);
              appState.achievementTemplates = [];
              notify('Не удалось загрузить достижения');
            }
            if (appState.userData?.id) {
              try {
                const fresh = await apiJson(
                  `/api/bootstrap?external_id=${encodeURIComponent(appState.userData.id)}`
                );
                if (fresh.user) syncUserState(fresh.user);
              } catch (_) {}
            }
            appState.previousScreen = appState.screen;
            appState.screen = 'achievements';
            appState.activeHeaderPage = 'earn';
            renderWithTransition();
          })();
          return;
        }
        // Если идём назад на home - сбрасываем previousScreen
        if (targetScreen === 'home') {
          appState.previousScreen = null;
          appState.activeHeaderPage = null;
        }
        appState.screen = targetScreen;
        if (targetScreen === 'earn') {
          appState.activeHeaderPage = 'earn';
        }
        // Загружаем данные лидерборда при переходе
        if (targetScreen === 'leaderboard') {
          loadLeaderboardData(appState.activeLeague);
          // render() вызывается внутри loadLeaderboardData()
          return;
        }
        renderWithTransition();
        return;
      }

      const closePremiumBtn = e.target.closest('[data-close-premium]');
      if (closePremiumBtn) {
        appState.premiumModalOpen = false;
        render();
        return;
      }

      const premiumActionBtn = e.target.closest('[data-premium-action]');
      if (premiumActionBtn) {
        appState.previousScreen = appState.screen;
        appState.screen = "premium";
        appState.activeHeaderPage = "premium";
        renderWithTransition();
        return;
      }

      const goEarnBtn = e.target.closest('[data-go-earn]');
      if (goEarnBtn) {
        appState.previousScreen = appState.screen;
        appState.screen = "earn";
        appState.activeHeaderPage = "earn";
        renderWithTransition();
        return;
      }

      const openManualBtn = e.target.closest('[data-open-manual]');
      if (openManualBtn) {
        e.preventDefault();
        e.stopPropagation();
        // Открываем Smart Kitchen на шаге 0 - выбор метода добавления
        appState.smartKitchenModalOpen = true;
        appState.kitchen.step = 0;
        appState.kitchen.imagePreview = null;
        appState.kitchen.aiResult = null;
        appState.kitchen.aiAnalyzing = false;
        appState.kitchen.query = '';
        appState.kitchen.selectedFoodId = null;
        appState.kitchen.quantity = 1;
        appState.kitchen.aiQuantity = 1;
        render();
        return;
      }

      const goFriendsBtn = e.target.closest('[data-go-friends]');
      if (goFriendsBtn) {
        appState.previousScreen = appState.screen;
        appState.screen = "friends";
        loadFriendsData();
        renderWithTransition();
        return;
      }

      const goPremiumBtn = e.target.closest('[data-go-premium]');
      if (goPremiumBtn) {
        appState.previousScreen = appState.screen;
        appState.screen = "premium";
        appState.activeHeaderPage = "premium";
        renderWithTransition();
        return;
      }

      const openPromoBtn = e.target.closest('[data-open-promo]');
      if (openPromoBtn) {
        appState.promoModalOpen = true;
        render();
        return;
      }

      const closePromoBtn = e.target.closest('[data-close-promo]');
      if (closePromoBtn) {
        appState.promoModalOpen = false;
        render();
        return;
      }

      // Обработчик для Дневника Тренировок
      const workoutBtn = e.target.closest('[data-workout-click="1"]');
      if (workoutBtn) {
        console.log('[workout-banner] Клик по баннеру Дневник Тренировок');
        appState.screen = 'workout';
        appState.currentWorkoutId = null;
        appState.workouts = null; // Сбрасываем чтобы показать индикатор загрузки
        console.log('[workout-banner] Перед загрузкой, workouts:', appState.workouts);
        // Загружаем тренировки
        loadWorkoutHistory().then(() => {
          console.log('[workout-banner] loadWorkoutHistory завершён, workouts:', appState.workouts);
          // Даём время на разблокировку _rendering
          setTimeout(() => {
            console.log('[workout-banner] Вызов render(), workouts:', appState.workouts);
            render();
          }, 300);
        });
        return;
      }

      // Обработчик для иконки часов
      const timeIconBtn = e.target.closest('[data-time-icon="1"]');
      if (timeIconBtn) {
        console.log('[time-icon] Клик по иконке часов');
        appState.screen = 'workout';
        appState.workouts = null; // Сбрасываем чтобы показать индикатор загрузки
        console.log('[time-icon] Перед загрузкой, workouts:', appState.workouts);
        // Загружаем тренировки
        loadWorkoutHistory().then(() => {
          console.log('[time-icon] loadWorkoutHistory завершён, workouts:', appState.workouts);
          setTimeout(() => {
            console.log('[time-icon] Вызов render(), workouts:', appState.workouts);
            render();
          }, 300);
        });
        return;
      }

      // Обработчик для кнопки начала тренировки (таймер)
      const startWorkoutBtn = e.target.closest('[data-start-workout="1"]');
      if (startWorkoutBtn) {
        console.log('[workout-timer] Клик по кнопке начала тренировки');
        window.startNewWorkout();
        return;
      }

      const achievementsOpenBtn = e.target.closest('[data-achievements-open]');
      if (achievementsOpenBtn) {
        (async () => {
          appState.achievementsModalOpen = true;
          try {
            appState.achievementTemplates = await apiJson('/api/achievements');
          } catch (err) {
            console.error(err);
            appState.achievementTemplates = [];
            notify('Не удалось загрузить достижения');
          }
          if (appState.userData?.id) {
            try {
              const fresh = await apiJson(
                `/api/bootstrap?external_id=${encodeURIComponent(appState.userData.id)}`
              );
              if (fresh.user) syncUserState(fresh.user);
            } catch (_) {}
          }
          render();
        })();
        return;
      }

      const closeAchievementsBtn = e.target.closest('[data-close-achievements]');
      if (closeAchievementsBtn) {
        (async () => {
          appState.achievementsModalOpen = false;
          if (appState.userData?.id) {
            try {
              const fresh = await apiJson(
                `/api/bootstrap?external_id=${encodeURIComponent(appState.userData.id)}`
              );
              if (fresh.user) syncUserState(fresh.user);
            } catch (_) {}
          }
          render();
        })();
        return;
      }

      const achBackdrop = e.target.closest('.achievements-modal-backdrop');
      if (achBackdrop && e.target === achBackdrop) {
        (async () => {
          appState.achievementsModalOpen = false;
          if (appState.userData?.id) {
            try {
              const fresh = await apiJson(
                `/api/bootstrap?external_id=${encodeURIComponent(appState.userData.id)}`
              );
              if (fresh.user) syncUserState(fresh.user);
            } catch (_) {}
          }
          render();
        })();
        return;
      }

      const activatePromoBtn = e.target.closest('[data-activate-promo]');
      if (activatePromoBtn) {
        handleActivatePromo();
        return;
      }

      const inviteFriendBtn = e.target.closest('[data-invite-friend]');
      if (inviteFriendBtn) {
        handleInviteFriend();
        return;
      }

      const addManualFoodBtn = e.target.closest('[data-add-manual-food]');
      if (addManualFoodBtn) {
        handleAddManualFood();
        return;
      }
      
      const cancelManualBtn = e.target.closest('[data-cancel-manual]');
      if (cancelManualBtn) {
        console.log('[manual-DEBUG] cancelManualBtn НАЖАТ!');
        appState.manualModalOpen = false;
        render();
        return;
      }
      
      const closeWeighBtn = e.target.closest('[data-close-weigh]');
      if (closeWeighBtn) {
        const isBackdrop = e.target.classList.contains('weigh-modal-backdrop');
        const isCloseButton = e.target.closest('.weigh-modal-close');
        if (isBackdrop || isCloseButton) {
          window.closeWeighModal();
          return;
        }
      }

      const saveWeighBtn = e.target.closest('[data-save-weigh]');
      if (saveWeighBtn) {
        console.log('[weigh] Клик по кнопке СОХРАНИТЬ');
        window.saveWeight();
        return;
      }

      const weighTabBtn = e.target.closest('[data-weigh-tab]');
      console.log('[weigh] weighTabBtn:', weighTabBtn ? 'найден' : 'НЕ НАЙДЕН');
      if (weighTabBtn) {
        console.log('[weigh] dataset.weighTab:', weighTabBtn.dataset.weighTab);
        window.switchWeighTab(weighTabBtn.dataset.weighTab);
        return;
      }

      const weighCardBtn = e.target.closest('[data-weigh-click]');
      if (weighCardBtn) {
        console.log('[weigh] Клик по карточке веса');
        window.openWeighModal();
        return;
      }

      // Обработчики для модалки замеров тела - ПРОВЕРЯЕМ ПЕРЕД закрытием!
      const saveMeasureBtn = e.target.closest('[data-save-measure]');
      if (saveMeasureBtn) {
        console.log('[measure] Клик по кнопке СОХРАНИТЬ');
        window.saveMeasurement();
        return;
      }

      const measureTabBtn = e.target.closest('[data-measure-tab]');
      if (measureTabBtn) {
        console.log('[measure] Переключение вкладки:', measureTabBtn.dataset.measureTab);
        window.switchMeasureTab(measureTabBtn.dataset.measureTab);
        return;
      }

      // Удаление замера - ПРОВЕРЯЕМ ПЕРЕД закрытием!
      const deleteMeasureBtn = e.target.closest('[data-delete-measure]');
      if (deleteMeasureBtn) {
        const measurementId = parseInt(deleteMeasureBtn.dataset.deleteMeasure);
        console.log('[measure] Клик по кнопке удаления, measurementId:', measurementId);
        if (confirm('Удалить этот замер?')) {
          console.log('[measure] Подтверждено, вызываем deleteMeasurement');
          window.deleteMeasurement(measurementId);
        } else {
          console.log('[measure] Отменено в confirm');
        }
        return;
      }

      // Редактирование замера - ПРОВЕРЯЕМ ПЕРЕД закрытием!
      const editMeasureBtn = e.target.closest('[data-edit-measure]');
      if (editMeasureBtn) {
        const measurementId = parseInt(editMeasureBtn.dataset.editMeasure);
        console.log('[measure] Клик по кнопке редактирования, measurementId:', measurementId);
        
        // Находим замер в истории и получаем данные
        const measurementItem = e.target.closest('.measure-history-item');
        if (!measurementItem) return;
        
        // Получаем текущие значения из data-атрибутов или парсим из HTML
        const values = {
          chest: null,
          waist: null,
          hips: null,
          thigh: null,
          arm: null
        };
        
        // Парсим значения из текста
        const labelValuePairs = measurementItem.querySelectorAll('.measure-history-param');
        labelValuePairs.forEach(pair => {
          const label = pair.querySelector('.measure-history-label')?.textContent;
          const value = pair.querySelector('.measure-history-value')?.textContent?.replace(' см', '');
          
          if (label && value) {
            if (label === 'Грудь') values.chest = value;
            if (label === 'Талия') values.waist = value;
            if (label === 'Бёдра') values.hips = value;
            if (label === 'Нога') values.thigh = value;
            if (label === 'Рука') values.arm = value;
          }
        });
        
        console.log('[measure] Текущие значения:', values);
        
        // Простое редактирование через prompt для каждого поля
        const newChest = prompt('Грудь (см):', values.chest || '');
        if (newChest === null) return; // Отменено
        
        const newWaist = prompt('Талия (см):', values.waist || '');
        if (newWaist === null) return;
        
        const newHips = prompt('Бёдра (см):', values.hips || '');
        if (newHips === null) return;
        
        const newThigh = prompt('Нога (см):', values.thigh || '');
        if (newThigh === null) return;
        
        const newArm = prompt('Рука (см):', values.arm || '');
        if (newArm === null) return;
        
        // Вызываем функцию обновления
        window.updateMeasurement(measurementId, {
          chest: newChest ? parseFloat(newChest) : null,
          waist: newWaist ? parseFloat(newWaist) : null,
          hips: newHips ? parseFloat(newHips) : null,
          thigh: newThigh ? parseFloat(newThigh) : null,
          arm: newArm ? parseFloat(newArm) : null
        });
        
        return;
      }

      // Закрытие модалки замеров - проверяем ПОСЛЕДНИМ
      const closeMeasureBtn = e.target.closest('[data-close-measure]');
      if (closeMeasureBtn) {
        const isBackdrop = closeMeasureBtn.classList.contains('measure-modal-backdrop');
        const isCloseButton = e.target.closest('.measure-modal-close');
        
        // Не закрываем, если клик был по input или другому интерактивному элементу внутри модалки
        const isInsideModal = e.target.closest('.measure-modal');
        const isInteractiveElement = e.target.tagName === 'INPUT' || 
                                     e.target.tagName === 'BUTTON' || 
                                     e.target.tagName === 'LABEL';
        
        console.log('[measure] Закрытие модалки:', { 
          isBackdrop, 
          isCloseButton, 
          isInsideModal, 
          isInteractiveElement,
          target: e.target.tagName 
        });
        
        // Закрываем только если клик по backdrop (не по модалке) или по кнопке закрытия
        if ((isBackdrop && !isInsideModal) || isCloseButton) {
          console.log('[measure] Закрываем модалку');
          window.closeMeasureModal();
          return;
        }
        // Если клик внутри модалки (input, button, label) — игнорируем
        if (isInsideModal && isInteractiveElement) {
          console.log('[measure] Игнорируем клик по интерактивному элементу');
          return;
        }
        // Если клик по backdrop, но target не сам backdrop — тоже игнорируем
        console.log('[measure] Игнорируем клик');
        return;
      }

      // Открытие модалки замеров тела
      const measureCardBtn = e.target.closest('[data-measure-click]');
      if (measureCardBtn) {
        console.log('[measure] Клик по карточке замеров');
        window.openMeasureModal();
        return;
      }

      const openJournalBtn = e.target.closest('[data-open-journal]');
      if (openJournalBtn) {
        appState.journalModalOpen = true;
        appState.journalTab = 'days';
        render();
        // Отрисовка дней и загрузка данных после рендера
        setTimeout(() => {
          console.log('[journal] Отрисовка недели после open');
          const strip = document.getElementById('week-strip');
          console.log('[journal] week-strip элемент:', strip ? 'найден' : 'НЕ НАЙДЕН');
          if (strip) {
            renderWeekStrip();
            loadDayData(appState.journalSelectedDate);
          } else {
            // Пробуем ещё раз через небольшую задержку
            setTimeout(() => {
              console.log('[journal] Повторная попытка найти week-strip');
              const strip2 = document.getElementById('week-strip');
              console.log('[journal] week-strip элемент (2):', strip2 ? 'найден' : 'НЕ НАЙДЕН');
              if (strip2) {
                renderWeekStrip();
                loadDayData(appState.journalSelectedDate);
              }
            }, 200);
          }
        }, 100);
        return;
      }

      // Обработчик для кнопки стрика в журнале
      const streakBtn = e.target.closest('[data-open-streak-modal="1"]');
      if (streakBtn) {
        if (typeof window.openStreakModal === 'function') {
          window.openStreakModal();
        }
        return;
      }

      // Обработчик для открытия деталей блюда из списка съеденного (ПЕРЕД journal!)
      // Игнорируем клики по кнопкам удаления
      if (e.target.closest('[data-fav-recipe]') || e.target.closest('[data-remove-meal-fav]')) {
        return; // Пусть обработчики выше по порядку сработают
      }
      const mealCard = e.target.closest('[data-open-meal-card]');
      console.log('[meal-card] Проверка, mealCard:', mealCard, 'target:', e.target);
      if (mealCard) {
        e.preventDefault();
        e.stopPropagation();
        const mealIdx = parseInt(mealCard.dataset.openMealCard);
        const mealDate = mealCard.dataset.mealDate || new Date().toISOString().split('T')[0];
        console.log('[meal-card] Клик по карточке блюда, индекс:', mealIdx, 'дата:', mealDate);
        const meals = appState.userData?.meals || [];
        const dayMeals = meals.filter(m => m.timestamp.startsWith(mealDate));
        console.log('[meal-card] Блюд за этот день:', dayMeals.length, 'ищу индекс:', mealIdx);
        if (dayMeals[mealIdx]) {
          appState.selectedMealDetails = dayMeals[mealIdx];
          appState.mealDetailsModalOpen = true;
          console.log('[meal-card] Открываю детали:', appState.selectedMealDetails);

          // Удаляем старую модалку если есть
          const oldModal = document.querySelector('[data-meal-details-modal]');
          if (oldModal) {
            console.log('[meal-card] Удаляю старую модалку');
            oldModal.remove();
          }

          // Вставляем новую
          const html = renderMealDetailsModal();
          console.log('[meal-card] renderMealDetailsModal вернул:', html ? 'HTML есть' : 'null/пусто');
          if (html) {
            const root = document.getElementById('root');
            root.insertAdjacentHTML('beforeend', html);
            console.log('[meal-card] Модалка вставлена');
            
            // Добавляем обработчик пересчёта веса
            setTimeout(() => {
              const weightInput = document.getElementById('meal-weight-input');
              if (weightInput) {
                weightInput.addEventListener('input', handleWeightChange);
                console.log('[meal-card] Обработчик веса добавлен');
              }
              
              // Обработчики для кнопок + и -
              const weightButtons = document.querySelectorAll('[data-weight-change]');
              weightButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const change = parseInt(btn.dataset.weightChange);
                  const input = document.getElementById('meal-weight-input');
                  if (input) {
                    const currentValue = parseInt(input.value) || 0;
                    const newValue = Math.max(1, Math.min(1000, currentValue + change));
                    input.value = newValue;
                    handleWeightChange({ target: input });
                    console.log('[meal-weight] Изменение на', change, 'г, новое значение:', newValue);
                  }
                });
              });
            }, 50);
            
            // Проверяем что модалка видна
            const newModal = document.getElementById('meal-details-modal');
            if (newModal) {
              console.log('[meal-card] Модалка найдена в DOM, display:', window.getComputedStyle(newModal).display);
              console.log('[meal-card] Классы:', newModal.className);
            }
          }
        } else {
          console.log('[meal-card] Блюдо не найдено! mealIdx:', mealIdx, 'dayMeals:', dayMeals);
        }
        return;
      }

      const openMealDetailsBtn = e.target.closest('[data-open-meal-details]');
      if (openMealDetailsBtn) {
        // Если клик по streak-badge — не открываем журнал
        if (e.target.closest('.streak-badge')) {
          return;
        }
        console.log('[journal] Открытие журнала из карточки Энергия');
        appState.journalModalOpen = true;
        appState.journalTab = 'days';
        render();
        return;
      }

      // Обработчик для кнопок +/- веса блюда (ПЕРЕД closeMealDetailsBtn!)
      const weightChangeBtn = e.target.closest('[data-weight-change]');
      if (weightChangeBtn) {
        e.preventDefault();
        e.stopPropagation();
        const change = parseInt(weightChangeBtn.dataset.weightChange);
        const input = document.getElementById('meal-weight-input');
        if (input) {
          const currentValue = parseInt(input.value) || 0;
          const newValue = Math.max(1, Math.min(1000, currentValue + change));
          input.value = newValue;
          handleWeightChange({ target: input });
          console.log('[meal-weight] Изменение на', change, 'г, новое значение:', newValue);
        }
        return;
      }

      // Обработчик для кнопки избранного в модалке блюда
      const favBtn = e.target.closest('.meal-details-fav-btn');
      if (favBtn) {
        e.preventDefault();
        e.stopPropagation();
        toggleFavoriteInMealDetails();
        return;
      }

      const closeMealDetailsBtn = e.target.closest('[data-close-meal-details]');
      if (closeMealDetailsBtn) {
        appState.mealDetailsModalOpen = false;
        appState.selectedMealDetails = null;
        render();
        return;
      }

      // Обработчик для удаления блюда
      const deleteMealBtn = e.target.closest('[data-delete-meal]');
      if (deleteMealBtn) {
        const mealId = deleteMealBtn.dataset.deleteMeal;
        if (confirm('Удалить эту запись?')) {
          handleDeleteMeal(mealId);
        }
        return;
      }

      const openWheelBtn = e.target.closest('[data-open-wheel]');
      if (openWheelBtn) {
        handleOpenWheel();
        return;
      }

      const closeJournalBtn = e.target.closest('[data-close-journal]');
      if (closeJournalBtn) {
        appState.journalModalOpen = false;
        render();
        return;
      }

      const journalTabBtn = e.target.closest('[data-journal-tab]');
      if (journalTabBtn) {
        appState.journalTab = journalTabBtn.dataset.journalTab;
        render();
        // Если переключились на дни - отрисовываем их
        if (appState.journalTab === 'days') {
          setTimeout(() => {
            const strip = document.getElementById('week-strip');
            if (strip) {
              renderWeekStrip();
              loadDayData(appState.journalSelectedDate);
            }
          }, 100);
        }
        // Если переключились на статистику - загружаем данные
        if (appState.journalTab === 'stats') {
          setTimeout(() => {
            loadStats(appState.statsPeriod);
          }, 100);
        }
        return;
      }
      
      const statsPeriodBtn = e.target.closest('[data-stats-period]');
      if (statsPeriodBtn) {
        const period = statsPeriodBtn.dataset.statsPeriod;
        // Проверка premium для МЕСЯЦ и ГОД
        if ((period === 'month' || period === 'year') && !appState.userData?.premium) {
          console.log('[stats] Блокировка: период', period, 'требует Premium');
          showNotification('🔒 Эта функция доступна только Premium пользователям', 'warning');
          return;
        }
        appState.statsPeriod = statsPeriodBtn.dataset.statsPeriod;
        console.log('[updateModalsOnly] Переключение периода на:', appState.statsPeriod);
        // Сначала рендерим (обновляем активный класс кнопки), потом загружаем данные
        render();
        setTimeout(() => loadStats(appState.statsPeriod), 100);
        return;
      }

      const statsViewBtn = e.target.closest('[data-stats-view]');
      if (statsViewBtn) {
        appState.statsView = statsViewBtn.dataset.statsView;
        console.log('[updateModalsOnly] Переключение вида на:', appState.statsView);
        // Перерисовываем график с новыми данными
        if (appState.statsData) {
          render();
          setTimeout(() => {
            drawStatsChart(appState.statsData, appState.statsView);
          }, 100);
        }
        return;
      }

      // ИИ аналитика прогресса
      const aiForecastBtn = e.target.closest('[data-ai-forecast]');
      if (aiForecastBtn) {
        console.log('[ai-forecast] Клик по кнопке ИИ аналитики');
        handleAiForecast();
        return;
      }

      const addToDiaryBtn = e.target.closest('[data-add-to-diary]');
      if (addToDiaryBtn) {
        handleAddToDiary();
        return;
      }

      const acceptPlanBtn = e.target.closest('[data-accept-plan]');
      if (acceptPlanBtn) {
        handleAcceptPlan();
        return;
      }
      
      const onboardingNextBtn = e.target.closest('[data-onboarding-next]');
      if (onboardingNextBtn) {
        console.log('[onboarding] Кнопка "Далее" нажата, текущий шаг:', appState.onboardingStep);
        console.log('[onboarding] appState.screen:', appState.screen);
        console.log('[onboarding] lastScreen:', appState.lastScreen);
        handleOnboardingNext();
        return;
      }
      
      const onboardingBackBtn = e.target.closest('[data-onboarding-back]');
      if (onboardingBackBtn) {
        appState.onboardingStep = Math.max(0, appState.onboardingStep - 1);
        render();
        return;
      }

      // Обработчик для кнопки "ПОДЕЛИТЬСЯ РЕЗУЛЬТАТОМ"
      const shareBtn = e.target.closest('.share-btn');
      if (shareBtn && appState.userData) {
        e.preventDefault();
        e.stopPropagation();
        handleShareResult();
        return;
      }

      // Обработчик для капель воды
      const waterDrop = e.target.closest('.water-drop');
      if (waterDrop) {
        const dropIndex = parseInt(waterDrop.dataset.drop);
        handleAddWater(dropIndex);
        return;
      }

      // Обработчик для переключения квестов
      const toggleQuestBtn = e.target.closest('[data-toggle-quest]');
      if (toggleQuestBtn) {
        handleToggleQuest(toggleQuestBtn.dataset.toggleQuest);
        return;
      }

      // Обработчик для кнопки микрофона
      const micBtn = e.target.closest('[data-mic="1"]');
      if (micBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleVoiceInput();
        return;
      }

      // Обработчик для кнопки "Рассчитать"
      const calculateBtn = e.target.closest('[data-calculate="1"]');
      if (calculateBtn) {
        handleCalculateAI();
        return;
      }

      // Обработчик для кнопки "Добавить в дневник"
      const addResultBtn = e.target.closest('[data-add-result="1"]');
      if (addResultBtn) {
        handleAddAIResult();
        return;
      }

      // Обработчик для закрытия модального окна УДАЛЁН - перемещён в начало обработчика

      // Обработчики для лидерборда
      const showRewardsBtn = e.target.closest('[data-show-rewards]');
      if (showRewardsBtn) {
        handleShowRewards();
        return;
      }

      const closeRewardsBtn = e.target.closest('[data-close-rewards]');
      if (closeRewardsBtn) {
        handleCloseRewards();
        return;
      }

      const leaderboardTabBtn = e.target.closest('[data-leaderboard-tab]');
      if (leaderboardTabBtn) {
        const newTab = leaderboardTabBtn.dataset.leaderboardTab;
        console.log('[leaderboard-tab] Переключение с', appState.leaderboardTab, 'на', newTab);
        appState.leaderboardTab = newTab;
        // Просто вызываем render() - экран перерисуется
        render();
        return;
      }

      const leagueBtn = e.target.closest('[data-league]');
      if (leagueBtn) {
        const selectedLeague = leagueBtn.dataset.league;
        console.log('[league-btn] Клик по лиге:', selectedLeague);
        // Обновляем состояние перед загрузкой
        appState.activeLeague = selectedLeague;
        appState.leaderboardTab = 'league';
        // Не сбрасываем lastActiveLeague - render() обнаружит изменение после загрузки данных
        loadLeaderboardData(selectedLeague);
        return;
      }

      // Обработчики для профиля / онбординга
      const genderBtn = e.target.closest('[data-gender]');
      if (genderBtn) {
        if (appState.screen === 'profile' && appState.userData) {
          appState.userData.gender = genderBtn.dataset.gender;
          document.querySelectorAll('[data-gender]').forEach(btn => btn.classList.remove('active'));
          genderBtn.classList.add('active');
          autoSaveProfileField('gender', appState.userData.gender);
        } else {
          appState.onboardingForm.gender = genderBtn.dataset.gender;
          render();
        }
        return;
      }

      const privacyToggle = e.target.closest('[data-privacy-toggle]');
      if (privacyToggle) {
        handleTogglePrivacy();
        return;
      }

      const setGoalBtn = e.target.closest('[data-set-goal]');
      if (setGoalBtn && appState.userData) {
        appState.userData.goal = setGoalBtn.dataset.setGoal;
        document.querySelectorAll('[data-set-goal]').forEach(btn => btn.classList.remove('active'));
        setGoalBtn.classList.add('active');
        // Автосохранение на сервер
        autoSaveProfileField('goal', appState.userData.goal);
        return;
      }

      const setActivityBtn = e.target.closest('[data-set-activity]');
      if (setActivityBtn && appState.userData) {
        appState.userData.activity = parseFloat(setActivityBtn.dataset.setActivity);
        document.querySelectorAll('[data-set-activity]').forEach(btn => btn.classList.remove('active'));
        setActivityBtn.classList.add('active');
        // Автосохранение на сервер
        autoSaveProfileField('activity', appState.userData.activity);
        return;
      }

      const calorieInput = e.target.closest('[data-calories]');
      if (calorieInput) {
        console.log('[profile] calorieInput changed:', calorieInput.value);
        handleSetCalories(parseInt(calorieInput.value));
        return;
      }

      // Обработчик для полей редактирования профиля
      const editFieldRow = e.target.closest('[data-edit-field]');
      if (editFieldRow && appState.screen === 'profile') {
        console.log('[profile] editFieldRow clicked:', editFieldRow.dataset.editField);
        const field = editFieldRow.dataset.editField;
        handleEditProfileField(field);
        return;
      }

      // Обработчик для полей ввода профиля
      const profileFieldInput = e.target.closest('[data-profile-field]');
      if (profileFieldInput && appState.screen === 'profile') {
        const field = profileFieldInput.dataset.profileField;
        const value = parseFloat(profileFieldInput.value);
        if (!isNaN(value)) {
          appState.userData[field] = value;
          appState.profileHasChanges = true;
          // Автосохранение на сервер
          autoSaveProfileField(field, value);
        }
        return;
      }

      const saveProfileBtn = e.target.closest('[data-save-profile]');
      if (saveProfileBtn) {
        handleSaveProfile();
        return;
      }

      const cancelProfileBtn = e.target.closest('[data-cancel-profile]');
      if (cancelProfileBtn) {
        appState.profileEditMode = false;
        render();
        return;
      }

      const legalRow = e.target.closest('[data-legal]');
      if (legalRow) {
        console.log('[profile] legalRow clicked:', legalRow.dataset.legal);
        handleOpenLegal(legalRow.dataset.legal);
        return;
      }

      const deleteAccountBtn = e.target.closest('[data-delete-account]');
      if (deleteAccountBtn) {
        console.log('[profile] deleteAccountBtn clicked');
        handleDeleteAccount();
        return;
      }

      const closeTermsBtn = e.target.closest('[data-close-terms]');
      if (closeTermsBtn) {
        appState.termsModalOpen = false;
        render();
        return;
      }

      const closePrivacyBtn = e.target.closest('[data-close-privacy]');
      if (closePrivacyBtn) {
        appState.privacyModalOpen = false;
        render();
        return;
      }

      const closeAiAnalysisBtn = e.target.closest('[data-close-ai-analysis]');
      if (closeAiAnalysisBtn) {
        appState.aiAnalysisModalOpen = false;
        appState.aiAnalysisResult = null;
        render();
        return;
      }

      const closeDeleteBtn = e.target.closest('[data-close-delete]');
      if (closeDeleteBtn) {
        appState.deleteModalOpen = false;
        render();
        return;
      }

      const confirmDeleteBtn = e.target.closest('[data-confirm-delete]');
      if (confirmDeleteBtn) {
        confirmDeleteAccount();
        return;
      }

      const calculateFormulaBtn = e.target.closest('[data-calculate-formula]');
      if (calculateFormulaBtn) {
        handleCalculateCalories();
        return;
      }

      // Обработчики для тренировок
      const openWorkoutModalBtn = e.target.closest('[data-open-workout-modal="1"]');
      if (openWorkoutModalBtn) {
        appState.workoutModalOpen = true;
        appState.lastWorkoutModalOpen = appState.workoutModalOpen;
        updateModalsOnly();
        return;
      }

      const closeWorkoutModalBtn = e.target.closest('[data-close-workout-modal="1"]');
      if (closeWorkoutModalBtn) {
        appState.workoutModalOpen = false;
        appState.lastWorkoutModalOpen = appState.workoutModalOpen;
        updateModalsOnly();
        return;
      }

      const closeWorkoutExerciseModalBtn = e.target.closest('[data-close-workout-exercise-modal="1"]');
      if (closeWorkoutExerciseModalBtn) {
        appState.workoutExerciseModalOpen = false;
        appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
        updateModalsOnly();
        return;
      }

      const closeWorkoutDetailBtn = e.target.closest('[data-close-workout-detail="1"]');
      if (closeWorkoutDetailBtn) {
        appState.workoutDetailModalOpen = false;
        appState.workoutDetailData = null;
        updateModalsOnly();
        return;
      }

      const saveWorkoutExerciseBtn = e.target.closest('[data-save-workout-exercise="1"]');
      if (saveWorkoutExerciseBtn) {
        const exerciseName = document.getElementById('workout-exercise-name')?.value || '';
        if (!exerciseName) {
          alert('Введите название упражнения');
          return;
        }
        // Сохраняем упражнение с пустыми значениями (только название)
        handleAddWorkout(exerciseName, '0', '0', '0', '0', '');
        return;
      }

      // Обработчик для кнопки "+ УПРАЖНЕНИЕ" на экране дневника
      const openAddExerciseBtn = e.target.closest('[data-open-add-exercise="1"]');
      if (openAddExerciseBtn) {
        console.log('[workout] Клик по + УПРАЖНЕНИЕ на экране дневника');
        // Открываем форму добавления упражнения
        appState.workoutExerciseModalOpen = true;
        appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
        updateModalsOnly();
        return;
      }

      // Обработчики для нового модального окна тренировки
      const workoutAiModeBtn = e.target.closest('[data-workout-ai-mode="1"]');
      if (workoutAiModeBtn) {
        console.log('[workout] AI режим - переход в smartKitchen');
        appState.workoutModalOpen = false;
        appState.screen = 'smartKitchen';
        appState.kitchen.step = 0;
        render();
        return;
      }

      const workoutManualModeBtn = e.target.closest('[data-workout-manual-mode="1"]');
      if (workoutManualModeBtn) {
        console.log('[workout] Клик по + УПРАЖНЕНИЕ!');
        // Открываем форму добавления упражнения
        appState.workoutModalOpen = false;
        appState.workoutExerciseModalOpen = true;
        appState.lastWorkoutModalOpen = appState.workoutModalOpen;
        appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
        // Используем setTimeout чтобы DOM успел обновиться
        setTimeout(() => updateModalsOnly(), 0);
        return;
      }

      const workoutFinishBtn = e.target.closest('[data-workout-finish="1"]');
      if (workoutFinishBtn) {
        console.log('[workout] Завершение тренировки');
        appState.workoutModalOpen = false;
        appState.lastWorkoutModalOpen = appState.workoutModalOpen;
        notify('Тренировка завершена!');
        updateModalsOnly();
        return;
      }

      const workoutCancelBtn = e.target.closest('[data-workout-cancel="1"]');
      if (workoutCancelBtn) {
        console.log('[workout] Отмена тренировки');
        appState.workoutModalOpen = false;
        appState.lastWorkoutModalOpen = appState.workoutModalOpen;
        updateModalsOnly();
        return;
      }

      const saveWorkoutBtn = e.target.closest('[data-save-workout="1"]');
      if (saveWorkoutBtn) {
        const exercise = document.getElementById('workout-exercise')?.value || '';
        const sets = document.getElementById('workout-sets')?.value || '0';
        const reps = document.getElementById('workout-reps')?.value || '0';
        const weight = document.getElementById('workout-weight')?.value || '0';
        const duration = document.getElementById('workout-duration')?.value || '0';
        const notes = document.getElementById('workout-notes')?.value || '';

        if (!exercise) {
          alert('Введите название упражнения');
          return;
        }

        handleAddWorkout(exercise, sets, reps, weight, duration, notes);
        appState.workoutExerciseModalOpen = false;
        appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
        return;
      }

      const deleteWorkoutBtn = e.target.closest('[data-delete-workout]');
      if (deleteWorkoutBtn) {
        if (confirm('Удалить эту тренировку?')) {
          handleDeleteWorkout(deleteWorkoutBtn.dataset.deleteWorkout);
        }
        return;
      }
    });
    appState.navDelegateAttached = true;
  }

  // Обработчики для инпутов веса и повторений (debounce 500мс)
  if (!appState.workoutInputHandlersAttached) {
    root.addEventListener('input', (e) => {
      const weightInput = e.target.closest('.workout-weight-input');
      const repsInput = e.target.closest('.workout-reps-input');
      
      if (weightInput || repsInput) {
        const input = weightInput || repsInput;
        const setId = input.dataset.setId;
        if (setId) {
          window.debounceSetUpdate(setId);
        }
      }
    });
    appState.workoutInputHandlersAttached = true;
  }

  // Обработчики для экрана друзей (всегда активны, вешаем один раз)
  if (!appState.kitchenHandlersAttached) {
    console.log('[attachEvents] Добавляю обработчики Smart Kitchen');
    root.addEventListener('click', (e) => {
      // ОТЛАДКА: Путь клика
      const path = [];
      let el = e.target;
      while (el && el !== document) {
        const attrs = el.getAttribute ? Array.from(el.attributes).map(a => `${a.name}="${a.value.substring(0,20)}"`).join(' ') : '';
        path.push(`${el.tagName}[${attrs}]`);
        el = el.parentElement;
      }
      console.log('[kitchen] Путь клика:', path.join(' > '));
      console.log('[kitchen] closest data-open-camera:', e.target.closest('[data-open-camera]')?.tagName);
      console.log('[kitchen] closest data-open-gallery:', e.target.closest('[data-open-gallery]')?.tagName);
      // Общая отладка для всех кликов
      if (appState.screen === 'smartKitchen') {
        console.log('[kitchen] Клик на экране Smart Kitchen:', e.target);
      }
      
      const kitchenStepBtn = e.target.closest('[data-kitchen-step]');
      if (kitchenStepBtn) {
        const stepVal = kitchenStepBtn.dataset.kitchenStep;
        
        // Кнопка "Изменить" — возвращаем к форме ввода, очищаем результат
        if (stepVal === '2-back') {
          appState.aiParseResult = null;
          render();
          return;
        }
        
        console.log('[kitchen] Клик по кнопке шага:', stepVal);
        const newStep = parseInt(stepVal);
        const oldStep = appState.kitchen.step;

        // Принудительно делаем полный рендер если шаг изменился
        if (newStep !== oldStep) {
          console.log('[kitchen] Шаг изменился, принудительный рендер');
          appState.lastKitchenStep = oldStep; // Устанавливаем старый шаг для триггера ДО изменения шага
          appState.kitchen.step = newStep;
          console.log('[kitchen] Новый шаг:', newStep, 'Старый шаг:', oldStep, 'lastKitchenStep:', appState.lastKitchenStep);

          // Полная перерисовка экрана
          root.innerHTML = `
            <div class="app-shell">
              ${renderScreen()}
            </div>
            ${renderBottomNav()}
            ${renderPremiumModal()}
            ${renderAchievementsModal()}
            ${renderPromoModal()}
            ${renderSmartKitchenModal()}
            ${renderRecipeDetail()}
            ${renderWeighModal()}
            ${renderJournalModal()}
          `;
          attachEvents();
          appState.eventsAttached = true;
          appState.lastKitchenStep = newStep;
        }
        return;
      }

      const kitchenCategoryBtn = e.target.closest('[data-kitchen-category]');
      if (kitchenCategoryBtn) {
        console.log('[kitchen] Клик по категории:', kitchenCategoryBtn.dataset.kitchenCategory);
        appState.kitchen.category = kitchenCategoryBtn.dataset.kitchenCategory;
        render();
        return;
      }

      const openCameraBtn = e.target.closest('[data-open-camera]');
      if (openCameraBtn) {
        console.log('[kitchen] Клик по камере');
        e.preventDefault();
        e.stopPropagation();
        handleOpenCamera();
        return;
      }

      const openGalleryBtn = e.target.closest('[data-open-gallery]');
      if (openGalleryBtn) {
        console.log('[kitchen] Клик по галерее');
        e.preventDefault();
        e.stopPropagation();
        handleOpenGallery();
        return;
      }

      const addAiResultBtn = e.target.closest('[data-add-ai-result]');
      if (addAiResultBtn) {
        console.log('[kitchen] Добавление AI результата');
        handleAddAiResult();
        return;
      }

      const goBackBtn = e.target.closest('[data-go-back]');
      if (goBackBtn) {
        console.log('[kitchen] Клик по кнопке Назад');
        appState.screen = appState.previousScreen || "home";
        render();
        return;
      }

      const capturePhotoBtn = e.target.closest('[data-capture-photo]');
      if (capturePhotoBtn) {
        console.log('[kitchen] Захват фото');
        handleCapturePhoto();
        return;
      }

      const cancelCameraBtn = e.target.closest('[data-cancel-camera]');
      if (cancelCameraBtn) {
        console.log('[kitchen] Отмена камеры');
        handleCancelCamera();
        return;
      }

      const selectFoodBtn = e.target.closest('[data-select-food]');
      if (selectFoodBtn) {
        console.log('[kitchen] Выбор продукта:', selectFoodBtn.dataset.selectFood);
        appState.kitchen.selectedFoodId = selectFoodBtn.dataset.selectFood;
        appState.kitchen.step = 3;
        render();
        return;
      }

      // Обработчик для поля поиска
      const searchInput = document.getElementById('food-search');
      if (searchInput && e.target === searchInput) {
        console.log('[kitchen] Ввод в поиске:', searchInput.value);
        // Обновление произойдет автоматически через рендер при изменении
        return;
      }
    });
    appState.kitchenHandlersAttached = true;
    console.log('[attachEvents] Обработчики Smart Kitchen добавлены');
  }

  // Обработчики для экрана друзей (всегда активны, вешаем один раз)
  if (!appState.friendsHandlersAttached) {
    root.addEventListener('click', async (e) => {
      const friendsTabBtn = e.target.closest('[data-friends-tab]');
      if (friendsTabBtn) {
        const newTab = friendsTabBtn.dataset.friendsTab;
        console.log('[friends-tab] Клик по вкладке:', newTab);
        
        appState.friendsTab = newTab;
        
        // Перезагружаем данные при переключении вкладки
        await loadFriendsData();
        
        // Обновляем только контент вкладки без полной перерисовки
        updateFriendsTabContent();
        return;
      }

      const friendsSearchBtn = e.target.closest('[data-friends-search="1"]');
      if (friendsSearchBtn) {
        handleFriendsSearch();
        return;
      }

      const inviteFriendsBtn = e.target.closest('[data-invite-friends="1"]');
      if (inviteFriendsBtn) {
        handleInviteFriends();
        return;
      }

      // Обработчики для магазина
      const shopBuyBtn = e.target.closest('[data-shop-item]');
      if (shopBuyBtn) {
        handleShopBuy(shopBuyBtn.dataset.shopItem);
        return;
      }

      const shopStarsBtn = e.target.closest('[data-stars-amount]');
      if (shopStarsBtn) {
        handleShopStarsPurchase(parseInt(shopStarsBtn.dataset.starsAmount));
        return;
      }
    });
    appState.friendsHandlersAttached = true;
  }

  // Обработчики для числовых инпутов и кнопок +/− (вешаем на root)
  if (!appState.inputHandlersAttached) {
    root.addEventListener('click', (e) => {
      const decBtn = e.target.closest('[data-dec]');
      if (decBtn) {
        const input = document.getElementById(decBtn.dataset.dec);
        if (!input) return;
        const min = Number(input.min) || 0;
        const step = Number(input.step) || 1;
        const value = Number(input.value) || 0;
        const newValue = Math.max(min, value - step);
        input.value = String(newValue);
        input.dispatchEvent(new Event("input"));
        return;
      }
      
      const incBtn = e.target.closest('[data-inc]');
      if (incBtn) {
        const input = document.getElementById(incBtn.dataset.inc);
        if (!input) return;
        const max = Number(input.max) || 999;
        const step = Number(input.step) || 1;
        const value = Number(input.value) || 0;
        const newValue = Math.min(max, value + step);
        input.value = String(newValue);
        input.dispatchEvent(new Event("input"));
        return;
      }
    });
    appState.inputHandlersAttached = true;
  }

  // Обработчики для инпутов onboarding (вешаем один раз)
  if (!appState.onboardingHandlersAttached) {
    const setupOnboardingInput = (id, formKey, min, max, labelFn) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("input", (event) => {
        const val = Number(event.target.value);
        appState.onboardingForm[formKey] = isNaN(val) ? 0 : clamp(val, min, max);
        const label = event.target.closest(".field")?.querySelector("strong");
        if (label) label.textContent = labelFn(appState.onboardingForm[formKey]);
      });
    };
    
    setupOnboardingInput("onb-age", "age", 13, 100, v => `${v} лет`);
    setupOnboardingInput("onb-height", "height", 140, 230, v => `${v} см`);
    setupOnboardingInput("onb-weight", "weight", 30, 200, v => `${v} кг`);
    setupOnboardingInput("onb-targetWeight", "targetWeight", 0, 200, v => `${v} кг`);
    
    const nicknameInput = document.getElementById("onb-nickname");
    if (nicknameInput) {
      nicknameInput.addEventListener("input", (event) => {
        appState.onboardingForm.nickname = event.target.value;
        if (event.target.value.trim()) {
          appState.onboardingError = "";
        }
      });
    }
    
    appState.onboardingHandlersAttached = true;
  }

  // Делегирование для кнопок выбора (gender, goal, activity, theme)
  if (!appState.selectHandlersAttached) {
    root.addEventListener('click', (e) => {
      const genderBtn = e.target.closest('[data-gender]');
      if (genderBtn) {
        appState.onboardingForm.gender = genderBtn.dataset.gender;
        render();
        return;
      }

      const goalBtn = e.target.closest('[data-goal]');
      if (goalBtn) {
        appState.onboardingForm.goal = goalBtn.dataset.goal;
        render();
        return;
      }

      const activityBtn = e.target.closest('[data-activity]');
      if (activityBtn) {
        appState.onboardingForm.activity = Number(activityBtn.dataset.activity);
        render();
        return;
      }

      const themeBtn = e.target.closest('[data-theme]');
      if (themeBtn) {
        applyTheme(themeBtn.dataset.theme);
        render();
        return;
      }
      
      const toggleQuestBtn = e.target.closest('[data-toggle-quest]');
      if (toggleQuestBtn) {
        handleToggleQuest(toggleQuestBtn.dataset.toggleQuest);
        return;
      }

      // Обработчики списка покупок перенесены в основной обработчик кликов

      const editProfileBtn = e.target.closest('[data-edit-profile]');
      if (editProfileBtn) {
        appState.profileEditMode = true;
        appState.profileWeightDraft = appState.userData?.weight || 0;
        render();
        return;
      }
      
      const saveProfileBtn = e.target.closest('[data-save-profile]');
      if (saveProfileBtn) {
        handleSaveProfile();
        return;
      }
      
      const cancelProfileBtn = e.target.closest('[data-cancel-profile]');
      if (cancelProfileBtn) {
        appState.profileEditMode = false;
        render();
        return;
      }
      
      const calculateCaloriesBtn = e.target.closest('[data-calculate-calories]');
      if (calculateCaloriesBtn) {
        handleCalculateCalories();
        return;
      }

      const calculateFormulaBtn = e.target.closest('[data-calculate-formula]');
      if (calculateFormulaBtn) {
        handleCalculateCalories();
        return;
      }

      // Обработчики для модальных окон
      const openManualModalBtn = e.target.closest('[data-open-manual-modal]');
      if (openManualModalBtn) {
        appState.manualModalOpen = true;
        render();
        return;
      }
      
      const parseAiFoodBtn = e.target.closest('[data-parse-ai-food]');
      if (parseAiFoodBtn) {
        handleParseAiFood();
        return;
      }

      const suggestAiRecipeBtn = e.target.closest('[data-suggest-ai-recipe]');
      if (suggestAiRecipeBtn) {
        handleSuggestAiRecipe();
        return;
      }
      
      const mealTypeBtn = e.target.closest('[data-meal-type]');
      if (mealTypeBtn) {
        appState.smartKitchenMealType = mealTypeBtn.dataset.mealType;
        render();
        return;
      }

      // Обработчик для добавления рецепта из Smart Kitchen
      const addRecipeBtn = e.target.closest('[data-add-recipe]');
      if (addRecipeBtn) {
        handleAddRecipeFromSmartKitchen(
          addRecipeBtn.dataset.addRecipe,
          parseFloat(addRecipeBtn.dataset.recipeCalories),
          parseFloat(addRecipeBtn.dataset.recipeProtein),
          parseFloat(addRecipeBtn.dataset.recipeFats),
          parseFloat(addRecipeBtn.dataset.recipeCarbs),
          addRecipeBtn.dataset.recipeCategory
        );
        return;
      }

      // Обработчик для добавления AI рецепта в избранное
      const skFavoriteBtn = e.target.closest('[data-sk-favorite-recipe]');
      if (skFavoriteBtn) {
        const recipeIdx = parseInt(skFavoriteBtn.dataset.skFavoriteRecipe);
        const recipe = appState.smartKitchenRecipes[recipeIdx];
        if (recipe) {
          handleAddAiRecipeToFavorite(recipe);
        }
        return;
      }

      // Обработчик для добавления ингредиентов AI рецепта в список покупок
      const skShoppingBtn = e.target.closest('[data-sk-shopping-recipe]');
      if (skShoppingBtn) {
        const recipeIdx = parseInt(skShoppingBtn.dataset.skShoppingRecipe);
        const recipe = appState.smartKitchenRecipes[recipeIdx];
        if (recipe && recipe.ingredients) {
          handleAddAiRecipeIngredientsToShopping(recipe.ingredients);
        }
        return;
      }

      const kitchenBackBtn = e.target.closest('[data-kitchen-back]');
      if (kitchenBackBtn) {
        appState.kitchen.step = Math.max(0, appState.kitchen.step - 1);
        render();
        return;
      }
      
      const foodSelectBtn = e.target.closest('[data-food-select]');
      if (foodSelectBtn) {
        appState.kitchen.selectedFoodId = foodSelectBtn.dataset.foodSelect;
        render();
        return;
      }
      
      const addFoodToMealBtn = e.target.closest('[data-add-food-to-meal]');
      if (addFoodToMealBtn) {
        handleAddFoodToMeal();
        return;
      }
    });

    appState.selectHandlersAttached = true;
  }
}

// Адаптация рецепта через AI Chef
async function handleAiChefAdaptation(recipe, action) {
  if (!appState.userData) return;

  const actionMap = {
    'less-cal': 'уменьши калории на 30%',
    'more-cal': 'увеличь калории на 30%',
    'more-protein': 'добавь больше белка',
    'less-fat': 'уменьши жиры на 30%',
  };

  const actionText = actionMap[action];
  if (!actionText) return;

  appState.aiChefWorking = true;
  render();

  try {
    const response = await fetch('/api/ai/adapt-recipe', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        external_id: appState.userData.id,
        recipe: recipe,
        adaptation: actionText
      })
    });

    const data = await response.json();

    if (data.error) {
      notify(String(data.error));
    } else if (data.recipe) {
      // Обновляем текущий рецепт
      appState.selectedRecipeDetail = data.recipe;
      // Обновляем в общем списке
      const idx = appState.smartKitchenRecipes.indexOf(recipe);
      if (idx >= 0) {
        appState.smartKitchenRecipes[idx] = data.recipe;
      }
      notify('✨ AI Chef адаптировал рецепт!');
    } else {
      notify('AI Chef не смог адаптировать рецепт 😔');
    }
  } catch (error) {
    console.error('[AI Chef] Error:', error);
    notify('Ошибка соединения с AI Chef');
  } finally {
    appState.aiChefWorking = false;
    render();
  }
}

// Генерация AI рецепта через OpenRouter API
async function generateAiRecipe(products, mealType) {
  if (!appState.userData) return;

  const generateBtn = document.querySelector('.smart-kitchen-btn');
  const generateText = document.getElementById('smart-kitchen-btn-text');

  if (generateBtn) {
    generateBtn.disabled = true;
  }
  if (generateText) {
    generateText.textContent = '🤖 AI готовит…';
  }

  try {
    const response = await fetch('/api/ai/suggest-recipes', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        external_id: appState.userData.id,
        products: products,
        meal_type: mealType
      })
    });

    const data = await response.json();

    console.log('[AI Recipe] Response:', JSON.stringify(data).substring(0, 200));

    if (data.error) {
      notify(String(data.error));
      appState.smartKitchenRecipes = [];
    } else if (data.recipes && data.recipes.length > 0) {
      appState.smartKitchenRecipes = data.recipes;
      console.log('[AI Recipe] Recipes set:', appState.smartKitchenRecipes.length);
      notify(`🍳 AI приготовил ${data.recipes.length} рецепт(ов)!`);
    } else {
      appState.smartKitchenRecipes = [];
      notify('AI не смог придумать рецепт 😔');
    }
    render();
  } catch (error) {
    console.error('[AI Recipe Generation] Error:', error);
    notify('Ошибка соединения с AI');
  } finally {
    if (generateBtn) {
      generateBtn.disabled = false;
    }
    if (generateText) {
      generateText.textContent = 'ПРИДУМАТЬ РЕЦЕПТЫ';
    }
  }
}

async function handleShareResult() {
  if (!appState.userData) return;
  
  const user = appState.userData;
  const remaining = Math.max(0, user.dailyCalories - user.eatenCalories);
  
  const shareText = `🔥 EathWM - Мой прогресс сегодня:
  
📊 Калории: ${user.eatenCalories}/${user.dailyCalories} ккал
🍗 Белки: ${user.eatenProtein}г
🥑 Жиры: ${user.eatenFats}г
🌾 Углеводы: ${user.eatenCarbs}г
⚡ Осталось: ${remaining} ккал

Присоединяйся! 💪`;

  // Пробуем Web Share API (откроет нативное меню шаринга с контактами)
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Мой прогресс EathWM',
        text: shareText,
      });
      console.log('[share] Успешно partagée');
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('[share] Ошибка шаринга:', err);
        fallbackCopyToClipboard(shareText);
      }
    }
  } else {
    // Фоллбэк: копируем в буфер обмена
    fallbackCopyToClipboard(shareText);
  }
}

function fallbackCopyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    notify('✅ Скопировано в буфер обмена!');
  }).catch(() => {
    notify('❌ Не удалось скопировать');
  });
}

// Обработчики которые требуют специальной логики (не делегируются)
function setupSpecialHandlers() {
  // Обработчик поиска еды
  document.getElementById("food-search")?.addEventListener("input", (event) => {
    appState.kitchen.query = event.target.value;
  });

  // Обработчик количества еды
  document.getElementById("food-quantity")?.addEventListener("input", (event) => {
    appState.kitchen.quantity = Number(event.target.value);
  });

  // Обработчик добавления еды
  document.querySelector("[data-add-meal]")?.addEventListener("click", addSelectedMeal);
}

async function handleFavoriteRecipe(recipeId) {
  if (!appState.userData) return;
  try {
    const user = await apiJson(`/api/favorites/${recipeId}`, {
      method: "POST",
      body: JSON.stringify({ external_id: appState.userData.id }),
    });
    syncUserState(user);
    notify("Рецепт добавлен в избранное");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось добавить рецепт");
  }
}

async function handleRemoveFavoriteRecipe(recipeId) {
  if (!appState.userData) return;
  try {
    const user = await apiJson(`/api/favorites/${recipeId}?external_id=${encodeURIComponent(appState.userData.id)}`, {
      method: "DELETE",
    });
    
    // Удаляем рецепт из локального списка избранного
    if (appState.userData.favorites) {
      appState.userData.favorites = appState.userData.favorites.filter(id => id !== recipeId);
    }
    
    notify("Рецепт удалён из избранного");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось удалить рецепт");
  }
}

async function handleToggleQuest(questId) {
  if (!appState.userData) return;
  try {
    const user = await apiJson(`/api/quests/${questId}/toggle`, {
      method: "POST",
      body: JSON.stringify({ external_id: appState.userData.id }),
    });
    syncUserState(user);
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось обновить задание");
  }
}

async function handleAddShopping(ingredient) {
  // Проверяем, нет ли уже такого ингредиента
  const exists = appState.shoppingList.some(item => item.text === ingredient);
  if (!exists) {
    const newItem = {
      id: Date.now().toString(),
      text: ingredient,
      checked: false
    };
    appState.shoppingList.push(newItem);
    saveShoppingList(appState.shoppingList);
  }
  render();
}

async function handleDeleteShopping(itemId) {
  appState.shoppingList = appState.shoppingList.filter((item) => item.id !== itemId);
  saveShoppingList(appState.shoppingList);
  render();
}

async function handleClearShopping() {
  if (confirm('Очистить весь список?')) {
    appState.shoppingList = [];
    saveShoppingList([]);
    render();
  }
}

async function handleSendShopping() {
  const list = appState.shoppingList || [];
  if (!list.length) {
    notify('Список пуст');
    return;
  }
  const unchecked = list.filter(item => !item.checked);
  const items = unchecked.length > 0 ? unchecked : list;
  const text = '🛒 Список покупок:\n' + items.map(item => `• ${item.text}`).join('\n');

  // Используем openTelegramLink для открытия окна выбора контакта
  const shareUrl = `https://t.me/share/url?text=${encodeURIComponent(text)}`;

  if (window.Telegram?.WebApp?.openTelegramLink) {
    window.Telegram.WebApp.openTelegramLink(shareUrl);
    return;
  }

  // Fallback: копируем в буфер
  try {
    await navigator.clipboard.writeText(text);
    notify('📋 Скопировано в буфер обмена');
  } catch (e) {
    alert(text);
  }
}

async function handleSaveProfile() {
  if (!appState.userData) return;
  try {
    const user = await apiJson(`/api/users/${appState.userData.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        external_id: appState.userData.id,
        weight: appState.userData.weight,
        target_weight: appState.userData.targetWeight,
        height: appState.userData.height,
        age: appState.userData.age,
        gender: appState.userData.gender,
        goal: appState.userData.goal,
        activity: appState.userData.activity,
        daily_calories: appState.userData.dailyCalories,
      }),
    });
    syncUserState(user);

    await apiJson(`/api/users/${appState.userData.id}/privacy`, {
      method: "PATCH",
      body: JSON.stringify({
        external_id: appState.userData.id,
        in_rating: appState.userData.inRating,
      }),
    });

    appState.profileHasChanges = false;
    render();
    notify("✓ Профиль сохранён");
  } catch (error) {
    console.error(error);
    notify("Не удалось сохранить профиль");
  }
}

// Автосохранение одного поля профиля (без уведомления)
async function autoSaveProfileField(field, value) {
  if (!appState.userData?.id) return;
  try {
    const body = { external_id: appState.userData.id };
    body[field] = value;
    const user = await apiJson(`/api/users/${appState.userData.id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    syncUserState(user);
    console.log(`[auto-save] ${field} = ${value} сохранено`);
  } catch (error) {
    console.error(`[auto-save] Ошибка сохранения ${field}:`, error);
  }
}

// Обработчики для профиля
function handleEditProfileField(field) {
  if (!appState.userData) return;
  const currentValue = appState.userData[field];
  const labels = {
    weight: 'Текущий вес (кг)',
    targetWeight: 'Желаемый вес (кг)',
    height: 'Рост (см)',
    age: 'Возраст (лет)',
    startWeight: 'Стартовый вес (кг)',
  };
  const newValue = prompt(`Введите "${labels[field] || field}":`, currentValue);
  if (newValue !== null && newValue !== '') {
    const parsedValue = field === 'age' ? parseInt(newValue) : parseFloat(newValue);
    if (!isNaN(parsedValue)) {
      appState.userData[field] = parsedValue;
      appState.profileHasChanges = true;
      render();
    }
  }
}

async function handleTogglePrivacy() {
  if (!appState.userData) return;
  appState.userData.inRating = !appState.userData.inRating;
  appState.profileHasChanges = true;
  
  // Обновляем CSS класс немедленно для визуальной обратной связи
  const toggle = document.querySelector('[data-privacy-toggle]');
  if (toggle) {
    if (appState.userData.inRating) {
      toggle.classList.add('active');
    } else {
      toggle.classList.remove('active');
    }
    console.log('[privacy] CSS класс обновлен:', appState.userData.inRating ? 'active' : 'inactive');
  }
  
  // Сохраняем настройки приватности на сервер
  try {
    await apiJson(`/api/users/${appState.userData.id}/privacy`, {
      method: "PATCH",
      body: JSON.stringify({
        external_id: appState.userData.id,
        in_rating: appState.userData.inRating,
      }),
    });
    console.log('[privacy] Настройки приватности сохранены на сервере');
  } catch (error) {
    console.error('[privacy] Ошибка сохранения:', error);
    notify("Не удалось сохранить настройки");
    // Откатываем состояние если ошибка
    appState.userData.inRating = !appState.userData.inRating;
    if (toggle) {
      if (appState.userData.inRating) {
        toggle.classList.add('active');
      } else {
        toggle.classList.remove('active');
      }
    }
  }
  
  render();
}

function handleSetGoal(goal) {
  if (!appState.userData) return;
  appState.userData.goal = goal;
  appState.profileHasChanges = true;
  render();
}

function handleSetActivity(activity) {
  if (!appState.userData) return;
  appState.userData.activity = parseFloat(activity);
  appState.profileHasChanges = true;
  render();
}

function handleSetCalories(calories) {
  if (!appState.userData) return;
  appState.userData.dailyCalories = calories;
  appState.profileHasChanges = true;
  render();
}

function handleOpenLegal(type) {
  if (type === 'terms') {
    appState.termsModalOpen = true;
    render();
  } else if (type === 'privacy') {
    appState.privacyModalOpen = true;
    render();
  }
}

async function handleDeleteAccount() {
  if (!appState.userData) return;
  appState.deleteModalOpen = true;
  render();
}

async function confirmDeleteAccount() {
  if (!appState.userData) return;
  try {
    const id = appState.userData.id || appState.userData.external_id;
    await apiJson(`/api/users/${id}`, { method: 'DELETE' });
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(CLIENT_ID_KEY);
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.close();
    } else {
      window.location.href = '/';
    }
  } catch (error) {
    notify('Не удалось удалить аккаунт: ' + error.message);
  }
}

async function handleDeleteMeal(mealId) {
  if (!appState.userData?.id) return;
  try {
    await apiJson(`/api/meals/${mealId}?external_id=${appState.userData.id}`, { method: 'DELETE' });
    // Обновляем данные пользователя
    const user = await apiJson(`/api/users/${appState.userData.id}`);
    syncUserState(user);
    // Закрываем модалку
    appState.mealDetailsModalOpen = false;
    appState.selectedMealDetails = null;
    notify('✅ Запись удалена');
    
    // Принудительный полный рендер - полностью перерисовываем экран
    root.innerHTML = `
      <div class="app-shell">
        ${renderScreen()}
      </div>
      ${renderBottomNav()}
      ${renderPremiumModal()}
      ${renderAchievementsModal()}
      ${renderPromoModal()}
      ${renderSmartKitchenModal()}
      ${renderRecipeDetail()}
      ${renderWeighModal()}
      ${renderJournalModal()}
      ${renderMealDetailsModal()}
      ${renderWorkoutModal()}
      ${renderWorkoutExerciseModal()}
      ${renderAiInputModal()}
    `;
    attachEvents();
    appState.eventsAttached = true;
    appState.lastScreen = 'home';
  } catch (error) {
    console.error('[delete-meal] Ошибка:', error);
    notify('Не удалось удалить запись');
  }
}

// Пересчёт калорий и макросов при изменении веса
function handleWeightChange(e) {
  const input = e.target;
  const baseWeight = parseFloat(input.dataset.baseWeight) || 100;
  const baseCalories = parseFloat(input.dataset.baseCalories) || 0;
  const baseProtein = parseFloat(input.dataset.baseProtein) || 0;
  const baseFats = parseFloat(input.dataset.baseFats) || 0;
  const baseCarbs = parseFloat(input.dataset.baseCarbs) || 0;
  
  const newWeight = parseFloat(input.value) || 0;
  
  // Точный пересчёт: калории на 1 грамм
  const caloriesPerGram = baseCalories / baseWeight;
  const proteinPerGram = baseProtein / baseWeight;
  const fatsPerGram = baseFats / baseWeight;
  const carbsPerGram = baseCarbs / baseWeight;
  
  // Пересчитываем значения
  const newCalories = Math.round(newWeight * caloriesPerGram);
  const newProtein = (newWeight * proteinPerGram).toFixed(1);
  const newFats = (newWeight * fatsPerGram).toFixed(1);
  const newCarbs = (newWeight * carbsPerGram).toFixed(1);
  
  // Обновляем отображение
  const caloriesEl = document.getElementById('meal-calories-value');
  const proteinEl = document.getElementById('meal-protein-value');
  const fatsEl = document.getElementById('meal-fats-value');
  const carbsEl = document.getElementById('meal-carbs-value');
  
  if (caloriesEl) caloriesEl.textContent = newCalories;
  if (proteinEl) proteinEl.textContent = newProtein + 'г';
  if (fatsEl) fatsEl.textContent = newFats + 'г';
  if (carbsEl) carbsEl.textContent = newCarbs + 'г';
  
  // Сохраняем в базу
  saveMealWeight(newWeight, newCalories, parseFloat(newProtein), parseFloat(newFats), parseFloat(newCarbs));
  
  console.log('[weight-change]', {
    baseWeight, newWeight,
    caloriesPerGram: caloriesPerGram.toFixed(2),
    calories: newCalories,
    protein: newProtein,
    fats: newFats,
    carbs: newCarbs
  });
}

// Сохранение изменённого веса блюда в базу
async function saveMealWeight(weight, calories, protein, fats, carbs) {
  if (!appState.userData?.id || !appState.selectedMealDetails?.id) return;
  
  try {
    const mealId = appState.selectedMealDetails.id;
    await apiJson(`/api/meals/${mealId}?external_id=${appState.userData.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        weight: weight,
        calories: calories,
        protein: protein,
        fats: fats,
        carbs: carbs,
      }),
    });
    
    // Обновляем данные пользователя
    const user = await apiJson(`/api/users/${appState.userData.id}`);
    syncUserState(user);
    
    // Обновляем selectedMealDetails
    if (appState.selectedMealDetails) {
      appState.selectedMealDetails.quantity = weight / 100.0;
      appState.selectedMealDetails.calories = calories;
      appState.selectedMealDetails.protein = protein;
      appState.selectedMealDetails.fats = fats;
      appState.selectedMealDetails.carbs = carbs;
      // Обновляем base значения в input
      const input = document.getElementById('meal-weight-input');
      if (input) {
        input.dataset.baseCalories = calories;
        input.dataset.baseProtein = protein;
        input.dataset.baseFats = fats;
        input.dataset.baseCarbs = carbs;
      }
    }
    
    // Обновляем список блюд на главной странице
    updateMealListOnHome();
    
    console.log('[save-meal] Сохранено:', { weight, calories, protein, fats, carbs });
  } catch (error) {
    console.error('[save-meal] Ошибка:', error);
  }
}

// Обновление списка блюд на главной странице
function updateMealListOnHome() {
  const mealsList = document.getElementById('eaten-list');
  if (!mealsList || !appState.userData) {
    console.log('[update-meal-list] Не найден eaten-list или userData');
    return;
  }
  
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = (appState.userData.meals || []).filter(m => m.timestamp.startsWith(today));
  
  console.log('[update-meal-list] Обновляю', todayMeals.length, 'блюд');
  
  // Получаем все карточки блюд
  const mealCards = mealsList.querySelectorAll('.meal-card');
  
  // Обновляем каждую карточку
  todayMeals.forEach((meal, idx) => {
    const mealCard = mealCards[idx];
    if (mealCard) {
      // Обновляем калории
      const kcalEl = mealCard.querySelector('.meal-kcal');
      if (kcalEl) kcalEl.textContent = meal.calories + ' ккал';
      
      // Обновляем макросы
      const metaEl = mealCard.querySelector('.meal-meta');
      if (metaEl) {
        metaEl.textContent = `${meal.category} · Б:${meal.protein.toFixed(1)}г Ж:${meal.fats.toFixed(1)}г У:${meal.carbs.toFixed(1)}г`;
      }
      
      console.log('[update-meal-list] Обновлено блюдо', idx, ':', meal.name, meal.calories, 'ккал');
    }
  });
}

// Переключение избранного в модалке блюда
function toggleFavoriteInMealDetails() {
  if (!appState.selectedMealDetails) return;
  
  const meal = appState.selectedMealDetails;
  const identity = getClientIdentity();
  const favKey = 'meal_favorites_' + identity.externalId;
  
  // Загружаем текущие избранные
  let favorites = [];
  try {
    const data = localStorage.getItem(favKey);
    favorites = data ? JSON.parse(data) : [];
  } catch (e) {
    favorites = [];
  }
  
  // Проверяем есть ли уже в избранном
  const mealIdx = favorites.findIndex(f => f.id === meal.id);
  
  if (mealIdx >= 0) {
    // Убираем из избранного
    favorites.splice(mealIdx, 1);
    notify('💔 Убрано из избранного');
  } else {
    // Добавляем в избранное
    favorites.push({
      id: meal.id,
      name: meal.name,
      calories: meal.calories,
      protein: meal.protein,
      fats: meal.fats,
      carbs: meal.carbs,
      category: meal.category,
      addedAt: new Date().toISOString(),
    });
    notify('❤️ Добавлено в избранное');
  }
  
  // Сохраняем
  localStorage.setItem(favKey, JSON.stringify(favorites));
  
  // Обновляем иконку сердечка
  const favBtn = document.querySelector('.meal-details-fav-btn');
  if (favBtn) {
    const score = meal.nutri_score || {};
    const isFavorite = favorites.some(f => f.id === meal.id);
    favBtn.textContent = isFavorite ? '❤️' : (score.health_icon || '🤍');
  }
  
  console.log('[favorite] Избранное обновлено:', favorites.length, 'блюд');
}

// Удаление блюда из избранного
function handleRemoveMealFavorite(mealId) {
  console.log('[remove-meal-fav] Вызвана функция, mealId:', mealId);
  
  const identity = getClientIdentity();
  const favKey = 'meal_favorites_' + identity.externalId;
  
  let favorites = [];
  try {
    const data = localStorage.getItem(favKey);
    favorites = data ? JSON.parse(data) : [];
  } catch (e) {
    favorites = [];
  }
  
  console.log('[remove-meal-fav] До удаления:', favorites.length, 'блюд');
  
  // Удаляем блюдо
  const beforeCount = favorites.length;
  favorites = favorites.filter(f => f.id !== mealId);
  const afterCount = favorites.length;
  
  console.log('[remove-meal-fav] После удаления:', afterCount, 'блюд (было:', beforeCount, ')');
  
  localStorage.setItem(favKey, JSON.stringify(favorites));
  
  notify('💔 Убрано из избранного');
  
  // Перерисовываем страницу избранного
  render();
  
  console.log('[remove-meal-fav] Render вызван');
}

async function handleCalculateCalories() {
  if (!appState.userData) return;
  const u = appState.userData;
  const isMale = u.gender === 'M';
  let bmr = isMale
    ? 10 * u.weight + 6.25 * u.height - 5 * u.age + 5
    : 10 * u.weight + 6.25 * u.height - 5 * u.age - 161;
  let cal = bmr * (u.activity || 1.55);
  if (u.goal === 'lose') cal -= 400;
  if (u.goal === 'gain') cal += 400;
  cal = Math.max(isMale ? 1500 : 1200, Math.round(cal));
  appState.userData.dailyCalories = cal;
  appState.profileHasChanges = true;
  
  // Обновляем поле ввода после расчета
  setTimeout(() => {
    const calorieInput = document.querySelector('[data-calories]');
    if (calorieInput) {
      calorieInput.value = cal;
    }
  }, 50);
  
  render();
  notify('✓ Рассчитано: ' + cal + ' ккал');
}

async function handleParseAiFood() {
  if (!appState.aiParseResult) return;
  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        recipe_id: appState.aiParseResult.recipe_id,
        meal_type: appState.smartKitchenMealType,
      }),
    });
    syncUserState(user);
    appState.manualModalOpen = false;
    appState.aiParseResult = null;
    notify("Добавлено в дневник");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось добавить еду");
  }
}

async function handleSuggestAiRecipe() {
  if (!appState.userData) return;
  try {
    const productsInput = document.getElementById('smart-kitchen-input');
    const products =
      productsInput?.value?.trim() ||
      `продукты под ${appState.userData.dailyCalories || 2000} ккал, цель: ${appState.userData.goal || 'maintain'}`;
    const response = await fetch('/api/ai/suggest-recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        external_id: appState.userData.id,
        products,
        meal_type: appState.smartKitchenMealType || 'any',
      }),
    });
    const data = await response.json();
    if (data.error) {
      notify(data.error || 'Ошибка рецептов');
      return;
    }
    appState.smartKitchenRecipes = data.recipes || [];
    appState.lastSmartKitchenRecipes = JSON.parse(JSON.stringify(appState.smartKitchenRecipes || []));
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось получить рекомендации");
  }
}

async function handleAddFoodToMeal() {
  if (!appState.userData || !appState.kitchen.selectedFoodId) return;
  const food = FOOD_DATABASE[appState.kitchen.selectedFoodId];
  if (!food) return;
  
  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        food_id: food.id,
        meal_type: appState.kitchen.category,
        quantity: appState.kitchen.quantity,
      }),
    });
    syncUserState(user);
    appState.kitchen.step = 0;
    appState.kitchen.selectedFoodId = null;
    appState.kitchen.quantity = 1;
    notify("Еда добавлена");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось добавить еду");
  }
}

async function handleAddToDiary() {
  if (!appState.userData || !appState.selectedRecipeId) return;
  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        recipe_id: appState.selectedRecipeId,
        meal_type: appState.smartKitchenMealType,
      }),
    });
    syncUserState(user);
    appState.smartKitchenModalOpen = false;
    appState.manualModalOpen = false;
    notify("Добавлено в дневник");
    render();
  } catch (error) {
    console.error(error);
    notify('Не удалось добавить еду');
  }
}

async function handleActivatePromo() {
  const input = document.getElementById('promo-input');
  const errorEl = document.getElementById('promo-error');
  const successEl = document.getElementById('promo-success');
  const activateBtn = document.querySelector('[data-activate-promo]');
  
  if (!input) return;
  
  const code = input.value.trim();
  
  if (!code) {
    input.classList.add('error');
    if (errorEl) errorEl.textContent = 'Введите промокод';
    if (successEl) successEl.textContent = '';
    return;
  }
  
  input.classList.remove('error');
  if (errorEl) errorEl.textContent = '';
  if (successEl) successEl.textContent = '';
  
  if (activateBtn) {
    activateBtn.disabled = true;
  }
  
  try {
    const identity = getClientIdentity();
    const result = await apiJson('/api/promo/activate', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        code: code,
      }),
    });
    
    if (successEl) {
      successEl.textContent = '✓ Промокод активирован!';
    }
    
    if (result.user) {
      syncUserState(result.user);
    }
    
    setTimeout(() => {
      appState.promoModalOpen = false;
      render();
    }, 2000);
  } catch (error) {
    console.error(error);
    if (errorEl) {
      errorEl.textContent = error.message || 'Ошибка активации';
    }
  } finally {
    if (activateBtn) {
      activateBtn.disabled = false;
    }
  }
}

async function handleAddWater(dropIndex) {
  const WATER_PER_DROP = 250;
  const currentDrops = Math.floor((appState.userData?.waterIntake || 0) / 250);

  try {
    let user;

    // Если капля уже заполнена → удаляем воду
    if (dropIndex <= currentDrops) {
      user = await apiJson("/api/water", {
        method: "DELETE",
        body: JSON.stringify({
          external_id: appState.userData.id,
        }),
      });
    } else {
      // Иначе → добавляем воду
      user = await apiJson("/api/water", {
        method: "POST",
        body: JSON.stringify({
          external_id: appState.userData.id,
          amount_ml: WATER_PER_DROP,
        }),
      });
    }

    syncUserState(user);

    // Быстрое обновление UI воды без полной перерисовки
    const waterMlEl = document.getElementById('water-ml');
    const waterDropsEl = document.getElementById('water-drops');
    if (waterMlEl) {
      waterMlEl.textContent = user.waterIntake || 0;
    }
    if (waterDropsEl) {
      waterDropsEl.innerHTML = renderWaterDropsHTML(user.waterIntake || 0);
    }
  } catch (error) {
    console.error(error);
    notify('Не удалось обновить воду');
  }
}

// Голосовой ввод через Web Speech API
function handleVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    notify('⚠️ Голосовой ввод не поддерживается в этом браузере');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'ru-RU';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  console.log('[voice] Запуск распознавания...');
  notify('🎤 Говорите сейчас...');

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    console.log('[voice] Распознано:', transcript);

    // Вставляем текст в поле ввода
    const mealInput = document.getElementById('meal-text-input');
    if (mealInput) {
      mealInput.value = transcript;
      window.__mealText = transcript; // Сохраняем в глобальную переменную
    }

    notify('✅ Распознано: ' + transcript);
  };

  recognition.onerror = (event) => {
    console.error('[voice] Ошибка распознавания:', event.error, event);
    
    // Разные типы ошибок
    if (event.error === 'not-allowed') {
      notify('⚠️ Разрешите доступ к микрофону в настройках');
    } else if (event.error === 'no-speech') {
      notify('⚠️ Речь не распознана. Говорите громче или введите текст вручную');
    } else if (event.error === 'network') {
      notify('⚠️ Нет интернета для распознавания');
    } else {
      notify(`⚠️ Ошибка: ${event.error}. Введите текст вручную`);
    }
  };

  recognition.onend = () => {
    console.log('[voice] Распознавание завершено');
  };

  recognition.onstart = () => {
    console.log('[voice] Распознавание началось');
  };

  try {
    recognition.start();
    console.log('[voice] recognition.start() вызван');
  } catch (e) {
    console.error('[voice] Ошибка запуска:', e);
    notify('⚠️ Не удалось запустить распознавание');
  }
}

async function handleCalculateAI() {
  // Берём текст из DOM элемента
  const textarea = document.getElementById('meal-text-input');
  
  // Пробуем получить текст из нескольких источников (приоритет window.__mealText)
  let text = '';
  if (window.__mealText) {
    text = window.__mealText.trim();
  } else if (textarea && textarea.value) {
    text = textarea.value.trim();
  }
  
  console.log('[ai-parse-food] Текст для AI:', text);

  if (!text) {
    notify('Введите описание блюда');
    return;
  }

  // Проверка premium
  if (!appState.userData?.premium) {
    console.log('[ai-parse-food] Блокировка: требуется Premium');
    showNotification('🔒 AI-распознавание еды доступно только Premium пользователям', 'warning');
    return;
  }

  const calculateBtn = document.querySelector('[data-calculate="1"]');
  const calculateText = document.getElementById('calculate-text');

  // Показываем лоадер
  if (calculateBtn) {
    calculateBtn.disabled = true;
    calculateText.textContent = 'Анализирую…';
  }

  try {
    console.log('[ai-parse-food] Отправка запроса на /api/ai/parse-food:', text);
    const response = await apiJson("/api/ai/parse-food", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        text: text,
      }),
    });

    console.log('[ai-parse-food] Ответ от API:', JSON.stringify(response, null, 2));

    // Проверяем что есть error
    if (response.error) {
      throw new Error(response.error);
    }

    // Сохраняем результат
    appState.aiParseResult = response;
    window.__aiQuantity = 1;  // Сбрасываем количество
    console.log('[ai-parse-food] Результат сохранён:', appState.aiParseResult);

    // Возвращаем кнопку в исходное состояние
    if (calculateBtn) {
      calculateBtn.disabled = false;
      calculateText.textContent = 'РАССЧИТАТЬ';
    }

    // Показываем результат
    render();
  } catch (error) {
    console.error('[ai-parse-food] Ошибка:', error);
    notify('Ошибка AI расчёта: ' + error.message);
    if (calculateBtn) {
      calculateBtn.disabled = false;
      calculateText.textContent = 'РАССЧИТАТЬ';
    }
  }
}

async function handleAddAIResult() {
  const result = appState.aiParseResult;
  if (!result) return;

  try {
    // Определяем категорию приёма пищи по времени
    const hour = new Date().getHours();
    let category = 'snack';
    if (hour >= 6 && hour < 11) category = 'breakfast';
    else if (hour >= 11 && hour < 16) category = 'lunch';
    else if (hour >= 16 && hour < 22) category = 'dinner';

    // Используем /api/meals/ai для кастомных блюд
    const qty = window.__aiQuantity || 1;
    const user = await apiJson("/api/meals/ai", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        name: result.name,
        calories: result.calories,
        protein: result.protein,
        fats: result.fats,
        carbs: result.carbs,
        meal_type: category,
        quantity: qty,
      }),
    });

    syncUserState(user);
    appState.manualModalOpen = false;
    appState.aiParseResult = null;
    window.__aiQuantity = 1;
    notify('✅ Добавлено в дневник');
    
    console.log('[add-ai-result] После syncUserState, userData.meals:', appState.userData?.meals?.length, 'блюд');
    
    // Принудительный полный рендер - полностью перерисовываем экран
    root.innerHTML = `
      <div class="app-shell">
        ${renderScreen()}
      </div>
      ${renderBottomNav()}
      ${renderPremiumModal()}
      ${renderAchievementsModal()}
      ${renderPromoModal()}
      ${renderSmartKitchenModal()}
      ${renderRecipeDetail()}
      ${renderWeighModal()}
      ${renderJournalModal()}
      ${renderMealDetailsModal()}
      ${renderWorkoutModal()}
      ${renderWorkoutExerciseModal()}
      ${renderAiInputModal()}
    `;
    attachEvents();
    appState.eventsAttached = true;
    appState.lastScreen = 'home';
  } catch (error) {
    console.error('[add-ai-result] Ошибка:', error);
    notify('Ошибка добавления: ' + error.message);
  }
}

async function handleAddRecipeFromSmartKitchen(name, calories, protein, fats, carbs, category) {
  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        food_id: 'ai-recipe-custom',
        category: category || 'lunch',
        quantity: 1,
        custom_food: {
          name: name,
          calories: calories,
          protein: protein,
          fats: fats,
          carbs: carbs,
          weight_g: 300,
        },
      }),
    });

    syncUserState(user);
    appState.smartKitchenModalOpen = false;
    appState.smartKitchenRecipes = [];
    appState.lastSmartKitchenRecipes = [];
    notify('Рецепт добавлен в дневник');
    render();
  } catch (error) {
    console.error(error);
    tg?.showAlert?.('Ошибка: ' + error.message);
  }
}

// Добавление AI рецепта в избранное (сохраняем рецепт в localStorage)
function handleAddAiRecipeToFavorite(recipe) {
  if (!appState.userData) return;

  try {
    // Загружаем сохранённые рецепты
    const savedRecipes = JSON.parse(localStorage.getItem('smartKitchenFavorites') || '[]');

    // Проверяем, нет ли уже такого рецепта
    const exists = savedRecipes.some(r => r.name === recipe.name);
    if (exists) {
      notify('Рецепт уже в избранном ❤️');
      return;
    }

    // Добавляем рецепт
    savedRecipes.push({
      ...recipe,
      savedAt: new Date().toISOString(),
      category: recipe.category || appState.smartKitchenMealType || 'lunch',
    });

    localStorage.setItem('smartKitchenFavorites', JSON.stringify(savedRecipes));
    notify('Рецепт сохранён в избранное ❤️');
    render();
  } catch (error) {
    console.error('[AI Recipe Favorite] Error:', error);
    notify('Рецепт сохранён ❤️');
  }
}

// Добавление ингредиентов рецепта в список покупок
function handleAddRecipeIngredientsToShopping(recipe) {
  if (!recipe || !recipe.ingredients || recipe.ingredients.length === 0) {
    notify('Нет ингредиентов для добавления');
    return;
  }

  let addedCount = 0;
  recipe.ingredients.forEach(ingredient => {
    // Проверяем, нет ли уже такого ингредиента
    const exists = appState.shoppingList?.some(item => item.text.toLowerCase() === ingredient.toLowerCase());
    if (!exists) {
      appState.shoppingList = [...(appState.shoppingList || []), {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        text: ingredient,
        checked: false,
      }];
      addedCount++;
    }
  });

  saveShoppingList(appState.shoppingList);
  notify(`${recipe.name}: добавлено ${addedCount} ингредиентов 🛒`);
  render();
}

// Добавление ингредиентов AI рецепта в список покупок
function handleAddAiRecipeIngredientsToShopping(ingredients) {
  if (!ingredients || ingredients.length === 0) {
    notify('Нет ингредиентов для добавления');
    return;
  }

  let addedCount = 0;
  ingredients.forEach(ingredient => {
    // Проверяем, нет ли уже такого ингредиента
    const exists = appState.shoppingList?.some(item => item.text.toLowerCase() === ingredient.toLowerCase());
    if (!exists) {
      appState.shoppingList = [...(appState.shoppingList || []), {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        text: ingredient,
        checked: false,
      }];
      addedCount++;
    }
  });

  saveShoppingList(appState.shoppingList);
  notify(`Добавлено ${addedCount} ингредиентов в список покупок 🛒`);
  render();
}

async function handleAcceptPlan() {
  if (!appState.userData) return;
  try {
    const user = await apiJson("/api/users/complete-intro", {
      method: "POST",
      body: JSON.stringify({ external_id: appState.userData.id }),
    });
    syncUserState(user);
    appState.screen = "home";
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось сохранить план");
  }
}
async function handleAddManualFood() {
  if (!appState.userData) return;
  const name = document.getElementById('manual-food-name')?.value;
  const calories = parseFloat(document.getElementById('manual-food-calories')?.value) || 0;
  const protein = parseFloat(document.getElementById('manual-food-protein')?.value) || 0;
  const fats = parseFloat(document.getElementById('manual-food-fats')?.value) || 0;
  const carbs = parseFloat(document.getElementById('manual-food-carbs')?.value) || 0;
  
  if (!name || !calories) {
    notify("Введите название и калории");
    return;
  }
  
  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        custom_food: { name, calories, protein, fats, carbs },
        meal_type: appState.smartKitchenMealType,
      }),
    });
    syncUserState(user);
    appState.manualModalOpen = false;
    notify("Еда добавлена");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось добавить еду");
  }
}

async function handleToggleShopping(itemId) {
  const item = appState.shoppingList.find(i => i.id === itemId);
  if (item) {
    item.checked = !item.checked;
    saveShoppingList(appState.shoppingList);
    render();
  }
}

async function handleLogout() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(CLIENT_ID_KEY);
  localStorage.removeItem(THEME_KEY);
  window.location.reload();
}

// Вызов setupSpecialHandlers после рендера
function setupPostRenderHandlers() {
  setupSpecialHandlers();
}

async function handleCopyReferralLink() {
  try {
    const identity = getClientIdentity();
    const { link } = await apiJson(`/api/referral/link?external_id=${identity.externalId}`);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(link);
      notify("Реферальная ссылка скопирована!");
    } else {
      prompt("Скопируйте ссылку:", link);
    }
  } catch (error) {
    notify("Ошибка: " + error.message);
  }
}

async function handleUpdatePrivacy(inRating) {
  const identity = getClientIdentity();
  try {
    await apiJson(`/api/users/${identity.externalId}/privacy`, {
      method: "PATCH",
      body: JSON.stringify({ external_id: identity.externalId, in_rating: inRating }),
    });
  } catch (error) {
    notify("Ошибка обновления приватности");
  }
}

async function handleShowLegal(doc) {
  alert("Документ скоро будет доступен");
}

async function handleOpenWheel() {
  // Открываем модал колеса фортуны
  if (typeof window.openWheelModal === 'function') {
    window.openWheelModal();
  }
}

async function handleInviteFriend() {
  try {
    const identity = getClientIdentity();
    const { link } = await apiJson(`/api/referral/link?external_id=${identity.externalId}`);

    const shareText = "Привет! Я использую EathWM для питания. Присоединяйся и получи бонус при регистрации! 🎁";

    if (window.Telegram?.WebApp) {
      const shareUrl = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(shareText);
      window.Telegram.WebApp.openTelegramLink(shareUrl);
    } else {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(link);
        notify("Реферальная ссылка скопирована!");
      } else {
        prompt("Скопируйте ссылку:", link);
      }
    }
  } catch (error) {
    notify("Ошибка: " + error.message);
  }
}

async function loadFriendsData() {
  const identity = getClientIdentity();
  console.log('[loadFriendsData] external_id:', identity.externalId);
  try {
    const url = `/api/friends?external_id=${encodeURIComponent(identity.externalId)}`;
    console.log('[loadFriendsData] Запрос URL:', url);
    const data = await apiJson(url);
    console.log('[loadFriendsData] Получены данные:', data);
    appState.friendsData = data;
  } catch (error) {
    console.error('[loadFriendsData] Ошибка загрузки:', error);
    appState.friendsData = { friends: [], events: [], count: 0 };
  }
}

async function handleFriendsSearch() {
  const input = document.getElementById('friends-search-input');
  const query = input?.value?.trim() || '';
  
  if (!query) {
    appState.friendsSearchResult = null;
    render();
    return;
  }

  appState.friendsSearchQuery = query;

  try {
    const identity = getClientIdentity();
    const result = await apiJson(`/api/friends/search?username=${encodeURIComponent(query)}&external_id=${identity.externalId}`);
    appState.friendsSearchResult = result;

    // Добавляем найденного пользователя как друга
    await apiJson('/api/friends/add', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        friend_id: result.external_id
      })
    });

    // Обновляем список друзей
    await loadFriendsData();
    notify(`Друг ${result.nickname} добавлен!`);
  } catch (error) {
    if (error.message.includes('404')) {
      notify('Пользователь не найден');
    } else {
      notify('Ошибка: ' + error.message);
    }
  }

  render();
}

async function handleInviteFriends() {
  try {
    const identity = getClientIdentity();
    const { link } = await apiJson(`/api/referral/link?external_id=${identity.externalId}`);

    const shareText = "Привет! Я использую EathWM для питания. Присоединяйся и получи 3 дня PREMIUM + 150 EATCOIN! 🎁";

    if (window.Telegram?.WebApp) {
      const shareUrl = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(shareText);
      window.Telegram.WebApp.openTelegramLink(shareUrl);
    } else {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(link);
        notify("Реферальная ссылка скопирована!");
      } else {
        prompt("Скопируйте ссылку:", link);
      }
    }
  } catch (error) {
    notify("Ошибка: " + error.message);
  }
}

function updateFriendsTabContent() {
  const friendsTab = appState.friendsTab || 'myCircle';
  const friendsData = appState.friendsData || { friends: [], events: [], count: 0 };
  const searchQuery = appState.friendsSearchQuery || '';
  
  // Обновляем активный класс на вкладках
  document.querySelectorAll('.friends-screen .tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.friendsTab === friendsTab);
  });
  
  // Находим контейнер контента
  const contentContainer = document.querySelector('.friends-screen .friends-content');
  if (!contentContainer) return;
  
  // Генерируем новый контент
  const newContent = friendsTab === 'myCircle' ? `
    <div class="friends-search-card card panel">
      <div class="friends-search-input-wrapper">
        <input type="text" class="friends-search-input" id="friends-search-input" placeholder="Введите @username" value="${searchQuery}" />
        <button class="friends-search-btn" data-friends-search="1">🔍</button>
      </div>
    </div>

    <div class="card panel invite-friends-card" data-invite-friends="1">
      <div class="invite-friends-content">
        <div class="invite-friends-icon">🎁</div>
        <div class="invite-friends-info">
          <div class="invite-friends-title">ПРИГЛАСИТЬ ДРУЗЕЙ</div>
          <div class="invite-friends-subtitle">3 ДНЯ PREMIUM + 150 EATCOIN</div>
        </div>
        <div class="invite-friends-arrow">→</div>
      </div>
    </div>

    <div class="friends-list-header">
      <span class="friends-count-label">ТВОИ ДРУЗЬЯ (${friendsData.count})</span>
    </div>

    ${friendsData.count === 0 ? `
      <div class="friends-empty-state">
        <div class="friends-empty-text">Друзей пока нет. Пригласите первого!</div>
      </div>
    ` : `
      <div class="friends-list">
        ${friendsData.friends.map(friend => `
          <div class="friend-card">
            <div class="friend-avatar">${friend.nickname.charAt(0).toUpperCase()}</div>
            <div class="friend-info">
              <div class="friend-nickname">${escapeHtml(friend.nickname)}</div>
              <div class="friend-added">${formatDate(friend.addedAt)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  ` : `
    <div class="events-empty-state">
      ${friendsData.events.length === 0 ? `
        <div class="events-icon">🪄</div>
        <div class="events-title">СОБЫТИЯ</div>
        <div class="events-subtitle">Событий пока нет. Добавьте друзей!</div>
      ` : `
        <div class="events-list">
          ${friendsData.events.map(event => `
            <div class="event-card">
              <div class="event-text">${event.text}</div>
              <div class="event-date">${formatDate(event.date)}</div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
  
  contentContainer.innerHTML = newContent;
}

function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Сегодня';
  } else if (diffDays === 1) {
    return 'Вчера';
  } else if (diffDays < 7) {
    return `${diffDays} дн. назад`;
  } else {
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  }
}

// ===== Экран ожидания AI анализа =====
let aiAnalysisProgressInterval = null;

function showAiAnalysisProgress() {
  // Удаляем предыдущий экран если есть
  hideAiAnalysisProgress();

  const overlay = document.createElement('div');
  overlay.id = 'ai-analysis-progress-overlay';
  overlay.innerHTML = `
    <div class="ai-analysis-progress-card">
      <div class="ai-analysis-spinner">
        <div class="ai-analysis-spinner-ring"></div>
        <div class="ai-analysis-spinner-ring"></div>
        <div class="ai-analysis-spinner-ring"></div>
      </div>
      <div class="ai-analysis-title">🪄 Глубокий анализ</div>
      <div class="ai-analysis-status" id="ai-analysis-status-text">Собираем данные за 14 дней...</div>
      <div class="ai-analysis-progress-bar-container">
        <div class="ai-analysis-progress-bar" id="ai-analysis-progress-bar"></div>
      </div>
      <div class="ai-analysis-hint">Это может занять до 30 секунд. Не закрывайте приложение.</div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Анимация прогресс-бара (имитация, т.к. точное время неизвестно)
  let progress = 0;
  const stages = [
    { at: 15, text: 'Анализируем паттерны питания...' },
    { at: 40, text: 'Ищем скрытые привычки...' },
    { at: 60, text: 'Формируем персональный отчёт...' },
    { at: 80, text: 'Почти готово...' },
    { at: 95, text: 'Завершаем анализ...' }
  ];
  let stageIndex = 0;

  aiAnalysisProgressInterval = setInterval(() => {
    // Замедляемся к концу
    const increment = progress < 50 ? 2 : progress < 80 ? 1 : 0.5;
    progress = Math.min(progress + increment, 98);

    const bar = document.getElementById('ai-analysis-progress-bar');
    if (bar) bar.style.width = progress + '%';

    // Меняем текст статуса
    if (stageIndex < stages.length && progress >= stages[stageIndex].at) {
      const statusEl = document.getElementById('ai-analysis-status-text');
      if (statusEl) statusEl.textContent = stages[stageIndex].text;
      stageIndex++;
    }
  }, 500);
}

function hideAiAnalysisProgress() {
  if (aiAnalysisProgressInterval) {
    clearInterval(aiAnalysisProgressInterval);
    aiAnalysisProgressInterval = null;
  }
  const overlay = document.getElementById('ai-analysis-progress-overlay');
  if (overlay) overlay.remove();
}

async function handleShopBuy(itemId) {
  const identity = getClientIdentity();

  // Для AI анализа показываем экран прогресса
  if (itemId === 'ai_analysis') {
    showAiAnalysisProgress();
  }

  try {
    const result = await apiJson('/api/shop/buy', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        item_id: itemId
      })
    });

    // Скрываем прогресс для AI анализа
    if (itemId === 'ai_analysis') {
      hideAiAnalysisProgress();
    }

    syncUserState(result);

    // Если это AI анализ — показываем результат
    if (itemId === 'ai_analysis' && result.ai_analysis) {
      const analysis = result.ai_analysis;

      // Проверяем, был ли возврат монет
      if (result.refunded || analysis.refund) {
        notify('⚠️ AI-анализ временно недоступен. Монеты возвращены на баланс.');
        render();
        return;
      }

      appState.aiAnalysisResult = analysis;
      appState.aiAnalysisResult.analysis_type = 'deep';
      appState.aiAnalysisModalOpen = true;
      render();
      return;
    }

    notify('Покупка успешна!');
    render();
  } catch (error) {
    // Скрываем прогресс при ошибке
    if (itemId === 'ai_analysis') {
      hideAiAnalysisProgress();
    }

    if (error.message.includes('Недостаточно монет')) {
      notify('Недостаточно монет для покупки');
    } else {
      notify('Ошибка: ' + error.message);
    }
  }
}

async function handleShopStarsPurchase(starsAmount) {
  // Маппинг звёзд на количество монет
  const coinsMap = {
    29: 500,
    75: 1500,
    199: 5000
  };
  const coinsAmount = coinsMap[starsAmount] || 500;
  
  try {
    const identity = getClientIdentity();
    const result = await apiJson(`/api/coins/invoice`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        coins: coinsAmount,
        stars: starsAmount
      })
    });

    if (result?.invoice_url && tg?.openInvoice) {
      tg.openInvoice(result.invoice_url, (status) => {
        if (status === 'paid') {
          // Перезагружаем данные пользователя после оплаты
          boot();
        }
      });
    } else {
      notify('Ошибка создания инвойса');
    }
  } catch (error) {
    notify('Ошибка: ' + error.message);
  }
}

async function loadLeaderboardData(league = 'bronze') {
  const identity = getClientIdentity();
  console.log('[loadLeaderboardData] Загрузка для лиги:', league);
  try {
    const data = await apiJson(`/api/leaderboard?external_id=${identity.externalId}&league=${league}`);
    console.log('[loadLeaderboardData] Получены данные, players.length:', data.players?.length || 0);
    appState.leaderboardData = data;
    appState.activeLeague = league;  // Обновляем активную лигу
    // Сбрасываем lastActiveLeague чтобы следующая загрузка вызвала перерисовку
    appState.lastActiveLeague = null;
    console.log('[loadLeaderboardData] Вызов render()');
    render();
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
    appState.leaderboardData = { players: [], myPosition: null, myExp: 0 };
    appState.lastActiveLeague = null;
    render();
  }
}

function handleShowRewards() {
  appState.rewardsModalOpen = true;
  render();
}

function renderRewardsModal() {
  if (!appState.rewardsModalOpen) return '';
  
  const leaderboardData = appState.leaderboardData || { myLeagueName: 'БРОНЗА', myMultiplier: 1 };
  
  const leagueNames = {
    bronze: 'БРОНЗА',
    silver: 'СЕРЕБРО',
    gold: 'ЗОЛОТО',
    platinum: 'ПЛАТИНА',
    diamond: 'АЛМАЗ'
  };
  
  const leagueColors = {
    bronze: 'linear-gradient(135deg, #b45309 0%, #78350f 100%)',
    silver: 'linear-gradient(135deg, #6b7280 0%, #374151 100%)',
    gold: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
    platinum: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    diamond: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
  };
  
  const leagueMultipliers = {
    bronze: 1,
    silver: 2,
    gold: 5,
    platinum: 10,
    diamond: 20
  };
  
  const getTimeToEndOfWeek = () => {
    const now = new Date();
    const endOfWeek = new Date();
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
    endOfWeek.setHours(23, 59, 59);
    const diff = endOfWeek - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days + 'd ' + hours + 'h';
  };
  
  const getSeasonEnd = () => {
    const now = new Date();
    const seasonEnd = new Date();
    seasonEnd.setDate(now.getDate() + (7 - now.getDay()) + 7);
    seasonEnd.setHours(23, 59, 59);
    const diff = seasonEnd - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days + 'd ' + hours + 'h';
  };
  
  const getRewardForPlace = (place, league) => {
    const rewards = {
      bronze: [1000, 500, 500, 100, 100, 100, 100, 100, 100, 100],
      silver: [2000, 1000, 1000, 200, 200, 200, 200, 200, 200, 200],
      gold: [5000, 2500, 2500, 500, 500, 500, 500, 500, 500, 500],
      platinum: [10000, 5000, 5000, 1000, 1000, 1000, 1000, 1000, 1000, 1000],
      diamond: [20000, 10000, 10000, 2000, 2000, 2000, 2000, 2000, 2000, 2000]
    };
    return rewards[league]?.[place - 1] || 0;
  };
  
  return `
    <div class="rewards-modal-backdrop" data-close-rewards="1">
      <div class="rewards-modal">
        <div class="rewards-modal-header">
          <h2 class="rewards-modal-title">Награды сезона</h2>
          <button class="rewards-modal-close" data-close-rewards="1">×</button>
        </div>

        <div class="rewards-multiplier">
          МНОЖИТЕЛЬ ${leaderboardData.myLeagueName || 'БРОНЗА'}: <span style="color: #4ade80;">X${leaderboardData.myMultiplier || 1}</span>
        </div>

        <div class="rewards-timers">
          <div class="rewards-timer">
            <span class="rewards-timer-label">КОНЕЦ ЭТАПА</span>
            <span class="rewards-timer-value">${getTimeToEndOfWeek()}</span>
          </div>
          <div class="rewards-timer">
            <span class="rewards-timer-label">КОНЕЦ СЕЗОНА</span>
            <span class="rewards-timer-value">${getSeasonEnd()}</span>
          </div>
        </div>

        <div class="rewards-promo-text">ТОП-20% ИГРОКОВ ПЕРЕЙДУТ В ЛИГУ ВЫШЕ!</div>

        <div class="rewards-leagues-scroll">
          ${Object.entries(leagueNames).map(([key, name]) => `
            <div class="rewards-league-card" style="background: ${leagueColors[key]}">
              <div class="rewards-league-header">
                <span class="rewards-league-name">${name}</span>
                <span class="rewards-league-multiplier">${leagueMultipliers[key]}</span>
              </div>
              <div class="rewards-league-prizes">
                <div class="rewards-prize-row">
                  <span class="rewards-prize-place">🥇 1 место</span>
                  <span class="rewards-prize-amount">${getRewardForPlace(1, key)} 🪙</span>
                </div>
                <div class="rewards-prize-row">
                  <span class="rewards-prize-place">🥈 2-3 место</span>
                  <span class="rewards-prize-amount">${getRewardForPlace(2, key)} 🪙</span>
                </div>
                <div class="rewards-prize-row">
                  <span class="rewards-prize-place">🥉 4-10 место</span>
                  <span class="rewards-prize-amount">${getRewardForPlace(4, key)} 🪙</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderLeaderboardContent() {
  console.log('[renderLeaderboardContent] Вызов, activeTab:', appState.leaderboardTab);
  
  // Перерисовываем контент лидерборда при смене вкладки
  const activeTab = appState.leaderboardTab || 'league';
  const activeLeague = appState.activeLeague || 'bronze';
  const leaderboardData = appState.leaderboardData || { players: [], hallOfFame: [] };
  
  const hallOfFame = document.querySelector('.leaderboard-hall-of-fame');
  const playersList = document.querySelector('.leaderboard-list');
  
  console.log('[renderLeaderboardContent] hallOfFame:', hallOfFame ? 'найден' : 'НЕ НАЙДЕН');
  console.log('[renderLeaderboardContent] playersList:', playersList ? 'найден' : 'НЕ НАЙДЕН');
  console.log('[renderLeaderboardContent] hallOfFame.length:', leaderboardData.hallOfFame?.length || 0);
  
  const leagueNames = {
    bronze: 'БРОНЗА',
    silver: 'СЕРЕБРО',
    gold: 'ЗОЛОТО',
    platinum: 'ПЛАТИНА',
    diamond: 'АЛМАЗ'
  };
  
  const getLeagueByExp = (exp) => {
    if (exp >= 10000) return 'diamond';
    if (exp >= 6000) return 'platinum';
    if (exp >= 3000) return 'gold';
    if (exp >= 1000) return 'silver';
    return 'bronze';
  };
  
  const getPlaceIcon = (position) => {
    if (position === 1) return '🥇';
    if (position === 2) return '🥈';
    if (position === 3) return '🥉';
    return '🏅';
  };
  
  const getAvatarColor = (position) => {
    if (position === 1) return '#fbbf24';
    if (position === 2) return '#94a3b8';
    if (position === 3) return '#b45309';
    return 'var(--bg)';
  };
  
  if (activeTab === 'league') {
    // Обновляем кнопки лиг
    const leaguesScroll = document.querySelector('.leaderboard-leagues-scroll');
    if (leaguesScroll) {
      leaguesScroll.innerHTML = Object.entries(leagueNames).map(([key, name]) => {
        const isActive = activeLeague === key;
        return `
          <button class="leaderboard-league-btn ${isActive ? 'active' : ''}" data-league="${key}">
            ${name}
          </button>
        `;
      }).join('');
    }
    
    // Обновляем список игроков
    const playersList = document.querySelector('.leaderboard-list');
    if (playersList) {
      if (leaderboardData.players.length === 0) {
        playersList.innerHTML = `
          <div class="leaderboard-empty-state">
            <div class="leaderboard-empty-icon">🏆</div>
            <div class="leaderboard-empty-text">СПИСОК ПУСТ</div>
          </div>
        `;
      } else {
        playersList.innerHTML = leaderboardData.players.map(player => `
          <div class="leaderboard-player-card ${player.isMe ? 'is-me' : ''}">
            <div class="leaderboard-position">${getPlaceIcon(player.position)}</div>
            <div class="leaderboard-avatar" style="background: ${getAvatarColor(player.position)}">
              ${player.nickname.charAt(0).toUpperCase()}
            </div>
            <div class="leaderboard-info">
              <div class="leaderboard-nickname">
                ${escapeHtml(player.nickname)}
                ${player.premium ? '<span class="leaderboard-premium-icon">⭐</span>' : ''}
              </div>
              <div class="leaderboard-league">${leagueNames[getLeagueByExp(player.exp)]}</div>
            </div>
            <div class="leaderboard-stats">
              <div class="leaderboard-exp">${player.exp}</div>
              ${player.reward > 0 ? `<div class="leaderboard-reward">+${player.reward} 🪙</div>` : ''}
            </div>
          </div>
        `).join('');
      }
    }
  } else if (activeTab === 'hall') {
    // Обновляем зал славы
    const hallOfFame = document.querySelector('.leaderboard-hall-of-fame');
    if (hallOfFame) {
      if (leaderboardData.hallOfFame && leaderboardData.hallOfFame.length > 0) {
        hallOfFame.innerHTML = leaderboardData.hallOfFame.map(player => `
          <div class="leaderboard-player-card ${player.isMe ? 'is-me' : ''}">
            <div class="leaderboard-position">${getPlaceIcon(player.position)}</div>
            <div class="leaderboard-avatar" style="background: ${getAvatarColor(player.position)}">
              ${player.nickname.charAt(0).toUpperCase()}
            </div>
            <div class="leaderboard-info">
              <div class="leaderboard-nickname">
                ${escapeHtml(player.nickname)}
                ${player.premium ? '<span class="leaderboard-premium-icon">⭐</span>' : ''}
              </div>
            </div>
            <div class="leaderboard-stats">
              <div class="leaderboard-streak">
                <span class="fire-icon">🔥</span>
                <span class="streak-value">${player.streak}</span>
                <span class="streak-label">ДНЕЙ</span>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        hallOfFame.innerHTML = `
          <div class="leaderboard-empty-state">
            <div class="leaderboard-empty-text">Зал славы пока пуст</div>
          </div>
        `;
      }
    }
  }
}

function handleCloseRewards() {
  appState.rewardsModalOpen = false;
  render();
}

async function handleSaveProfileData() {
  const identity = getClientIdentity();
  const user = appState.userData;
  try {
    await apiJson(`/api/users/${identity.externalId}`, {
      method: "PATCH",
      body: JSON.stringify({
        external_id: identity.externalId,
        weight: user.weight,
        target_weight: user.targetWeight,
        height: user.height,
        age: user.age,
        gender: user.gender,
        goal: user.goal,
        activity: user.activity,
        daily_calories: user.dailyCalories,
      }),
    });
    appState.profileHasChanges = false;
    showToast("✓ Сохранено");
    render();
  } catch (error) {
    notify("Ошибка сохранения: " + error.message);
  }
}

  // Обработчик для кнопки микрофона
  document.querySelector('[data-mic]')?.addEventListener('click', () => {
    alert('Голосовой ввод скоро');
  });

  // Обработчик для кнопки "Рассчитать"
  document.querySelector('[data-calculate]')?.addEventListener('click', async () => {
    const textarea = document.getElementById('meal-text-input');
    const calculateBtn = document.querySelector('.btn-calculate');
    const calculateText = document.getElementById('calculate-text');
    const resultDiv = document.getElementById('ai-result');
    
    if (!textarea || !textarea.value.trim()) {
      alert('Введите описание еды');
      return;
    }

    const identity = getClientIdentity();
    
    // Показать лоадер
    calculateBtn.disabled = true;
    calculateText.textContent = 'Анализирую…';

    try {
      const response = await fetch('/api/ai/parse-meal', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          external_id: identity.externalId,
          text: textarea.value.trim()
        })
      });

      const data = await response.json();
      
      if (data.error) {
        resultDiv.innerHTML = `<div style="color:#ef4444;">Ошибка: ${data.error}</div>`;
      } else {
        appState.aiParseResult = data;
        resultDiv.innerHTML = `
          <div class="ai-result-name">${escapeHtml(data.name)}</div>
          <div class="ai-result-macros">Б:${data.protein}г  Ж:${data.fats}г  У:${data.carbs}г</div>
          <div class="ai-result-kcal">${data.calories} ккал</div>
          <button class="btn-add-to-diary" data-add-to-diary="1">Добавить в дневник</button>
        `;
        
        // Обработчик для кнопки "Добавить в дневник"
        document.querySelector('[data-add-to-diary]')?.addEventListener('click', async () => {
          try {
            const user = await apiJson('/api/meals', {
              method: 'POST',
              body: JSON.stringify({
                external_id: identity.externalId,
                food_id: 'ai-generated',
                category: data.category || 'snack',
                quantity: 1,
                custom_food: {
                  name: data.name,
                  calories: data.calories,
                  protein: data.protein,
                  fats: data.fats,
                  carbs: data.carbs,
                  weight_g: data.weight_g || 100,
                },
              })
            });
            syncUserState(user);
            appState.manualModalOpen = false;
            appState.aiParseResult = null;
            render();
          } catch (error) {
            console.error(error);
            notify('Не удалось добавить еду');
          }
        });
      }
    } catch (error) {
      console.error(error);
      resultDiv.innerHTML = `<div style="color:#ef4444;">Ошибка соединения</div>`;
    } finally {
      calculateBtn.disabled = false;
      calculateText.textContent = 'РАССЧИТАТЬ';
    }
  });

  // Обработчик для кнопки микрофона в Smart Kitchen
  document.querySelector('[data-smart-kitchen-mic]')?.addEventListener('click', () => {
    alert('Голосовой ввод скоро');
  });

  // Список покупок - обработчики удалены, используем делегирование в attachEvents

  // Обработчики для экрана статистики
  const weighCard = document.querySelector('[data-weigh-click]');
  if (weighCard) {
    weighCard.addEventListener('click', () => {
      window.openWeighModal();
    });
  }

  // Табы динамики - используем делегирование событий
  if (!appState.dynamicsHandlersAttached) {
    root.addEventListener('click', (e) => {
      const dynamicsTab = e.target.closest('[data-dynamics-period]');
      if (dynamicsTab) {
        // Проверка premium для 3М и MAX
        const period = dynamicsTab.dataset.dynamicsPeriod;
        if ((period === '3m' || period === 'max') && !appState.userData?.premium) {
          console.log('[dynamics] Блокировка: период', period, 'требует Premium');
          showNotification('🔒 Эта функция доступна только Premium пользователям', 'warning');
          return;
        }
        document.querySelectorAll('.dynamics-tab').forEach(t => t.classList.remove('active'));
        dynamicsTab.classList.add('active');
        appState.dynamicsPeriod = dynamicsTab.dataset.dynamicsPeriod;
        console.log('[dynamics] Переключение периода на:', appState.dynamicsPeriod);
        // Загружаем данные и перерисовываем график
        loadWeightHistoryForChart(appState.dynamicsPeriod);
      }
    });
    appState.dynamicsHandlersAttached = true;
  }

  // ═══════════════════════════════════════════════════════════
  // ЖУРНАЛ
  // ═══════════════════════════════════════════════════════════

  // Функция открытия журнала
  function openJournal() {
    appState.journalModalOpen = true;
    render();
    setTimeout(() => {
      if (window.Telegram?.WebApp) {
        window.Telegram.WebApp.expand();
        // Разрешаем скролл в Telegram
        window.Telegram.WebApp.disableVerticalSwipes();
      }
      // Принудительно добавляем класс open модалу
      const modal = document.getElementById('journal-modal');
      if (modal) {
        modal.classList.add('open');
      }
      if (appState.journalTab === 'days') {
        renderWeekStrip();
        loadDayData(appState.journalSelectedDate);
      } else {
        loadStats(appState.statsPeriod);
      }
    }, 50);
  }

  // Кнопка календаря в блоке "Съедено сегодня"
  const calendarBtn = document.querySelector('.calendar-btn');
  if (calendarBtn) {
    // Удаляем старые обработчики клонированием элемента
    const newCalendarBtn = calendarBtn.cloneNode(true);
    calendarBtn.parentNode.replaceChild(newCalendarBtn, calendarBtn);
    newCalendarBtn.addEventListener('click', () => {
      openJournal();
    });
  }

  // Кнопка закрытия журнала
  const closeJournalBtn = document.querySelector('[data-close-journal]');
  if (closeJournalBtn) {
    const newCloseBtn = closeJournalBtn.cloneNode(true);
    closeJournalBtn.parentNode.replaceChild(newCloseBtn, closeJournalBtn);
    newCloseBtn.addEventListener('click', () => {
      appState.journalModalOpen = false;
      render();
      if (window.Telegram?.WebApp) {
        window.Telegram.WebApp.disableVerticalSwipes();
      }
    });
  }

  // Табы журнала
  document.querySelectorAll('[data-journal-tab]').forEach((tab) => {
    const newTab = tab.cloneNode(true);
    tab.parentNode.replaceChild(newTab, tab);
    newTab.addEventListener('click', () => {
      appState.journalTab = newTab.dataset.journalTab;
      render();
      setTimeout(() => {
        const modal = document.getElementById('journal-modal');
        if (modal) {
          modal.classList.add('open');
          if (window.Telegram?.WebApp) {
            window.Telegram.WebApp.expand();
          }
          if (appState.journalTab === 'days') {
            renderWeekStrip();
            loadDayData(appState.journalSelectedDate);
          } else {
            loadStats(appState.statsPeriod);
          }
        }
      }, 0);
    });
  });

  // Период статистики - обработчики теперь прикрепляются в updateModalsOnly()
  // чтобы работать корректно при открытии/закрытии модалки журнала

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

// ═══════════════════════════════════════════════════════════
// ФУНКЦИИ ЖУРНАЛА
// ═══════════════════════════════════════════════════════════

function renderWeekStrip() {
  const strip = document.getElementById('week-strip');
  if (!strip) return;

  const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
  strip.innerHTML = '';

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = days[d.getDay()];
    const dayNum = d.getDate();
    const isToday = i === 0;
    const isSelected = dateStr === appState.journalSelectedDate;

    const card = document.createElement('div');
    card.className = 'day-chip' + (isSelected ? ' active' : '');
    card.innerHTML = `
      <span class="day-name">${dayName}</span>
      <span class="day-num">${dayNum}</span>
    `;
    card.addEventListener('click', () => {
      document.querySelectorAll('.day-chip').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      appState.journalSelectedDate = dateStr;
      loadDayData(dateStr);
    });
    strip.appendChild(card);
  }
}

function loadDayData(dateStr) {
  if (!appState.userData) return;

  const dayMeals = (appState.userData.meals || []).filter(m =>
    m.timestamp.startsWith(dateStr)
  );

  const dayCalories = dayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
  const dayProtein = dayMeals.reduce((sum, m) => sum + (m.protein || 0), 0);
  const dayFats = dayMeals.reduce((sum, m) => sum + (m.fats || 0), 0);
  const dayCarbs = dayMeals.reduce((sum, m) => sum + (m.carbs || 0), 0);

  const dailyCalories = appState.userData.dailyCalories || 2000;
  const pct = Math.min(100, Math.round((dayCalories / dailyCalories) * 100));

  renderDayCard(dateStr, dayCalories, dayProtein, dayFats, dayCarbs, pct, dayMeals);
}

function renderDayCard(dateStr, calories, protein, fats, carbs, pct, meals) {
  const dayCardContainer = document.getElementById('day-card-container');
  const mealsCardContainer = document.getElementById('meals-card-container');

  if (!dayCardContainer || !mealsCardContainer) return;

  // Форматируем дату
  const dateObj = new Date(dateStr);
  const monthNames = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const dateLabel = `${dateObj.getDate()} ${monthNames[dateObj.getMonth()]} ${dateObj.getFullYear()}`.toUpperCase();

  // Карточка дня
  dayCardContainer.innerHTML = `
    <div class="day-card">
      <div class="day-card-header">
        <span class="day-card-label">${dateLabel}</span>
        <span class="day-card-percent ${pct >= 80 ? 'good' : ''}">${pct}%</span>
      </div>
      <div class="day-card-calories">
        <span class="day-card-kcal">${Math.round(calories)}</span>
        <span class="day-card-unit">ккал</span>
      </div>
      <div class="day-card-progress">
        <div class="day-card-progress-fill" style="width: ${pct}%"></div>
      </div>
      <div class="day-card-macros">
        <div class="macro-badge">
          <div class="dot protein"></div>
          <span class="macro-label-sm">БЕЛКИ</span>
          <span class="macro-val">${protein.toFixed(1)}г</span>
        </div>
        <div class="macro-badge">
          <div class="dot fats"></div>
          <span class="macro-label-sm">ЖИРЫ</span>
          <span class="macro-val">${fats.toFixed(1)}г</span>
        </div>
        <div class="macro-badge">
          <div class="dot carbs"></div>
          <span class="macro-label-sm">УГЛЕВОДЫ</span>
          <span class="macro-val">${carbs.toFixed(1)}г</span>
        </div>
      </div>
    </div>
  `;

  // Карточка записей
  if (!meals || meals.length === 0) {
    mealsCardContainer.innerHTML = `
      <div class="meals-card">
        <div class="meals-card-label">ЗАПИСИ</div>
        <div class="meals-empty">
          <div class="meals-empty-text">НЕТ ЗАПИСЕЙ</div>
        </div>
      </div>
    `;
  } else {
    mealsCardContainer.innerHTML = `
      <div class="meals-card">
        <div class="meals-card-label">ЗАПИСИ</div>
        ${meals.map((m, idx) => `
          <div class="meal-item" data-open-meal-card="${idx}" data-meal-date="${dateStr}" style="cursor:pointer;">
            <div class="meal-item-name">${escapeHtml(m.name)}</div>
            <div class="meal-item-meta">${escapeHtml(m.category || '')} · Б:${(m.protein || 0).toFixed(1)}г Ж:${(m.fats || 0).toFixed(1)}г У:${(m.carbs || 0).toFixed(1)}г</div>
            <div class="meal-item-kcal">${Math.round(m.calories || 0)} ккал</div>
          </div>
        `).join('')}
      </div>
    `;
  }
}

async function loadStats(period) {
  if (!appState.userData?.id) return;
  
  try {
    const stats = await apiJson('/api/stats', {
      method: 'POST',
      body: JSON.stringify({
        external_id: appState.userData.id,
        period: period,
      }),
    });
    
    console.log('[stats] Загружена статистика:', stats);
    appState.statsData = stats;
    
    // Обновляем только UI статистики без полного рендера
    updateStatsUI(stats);
    
    // Перерисовываем график
    setTimeout(() => {
      drawStatsChart(stats, appState.statsView);
    }, 100);
    
  } catch (error) {
    console.error('[stats] Ошибка загрузки статистики:', error);
    appState.statsData = {
      avgCalories: 0,
      avgProtein: 0,
      avgFats: 0,
      avgCarbs: 0,
      goal: appState.userData?.dailyCalories || 2000,
      chartData: [],
    };
    updateStatsUI(appState.statsData);
  }
}

function updateStatsUI(stats) {
  // Обновляем текстовые значения
  const avgCalEl = document.querySelector('.avg-card-kcal');
  const goalEl = document.querySelector('.avg-card-goal-value');
  const proteinEl = document.querySelectorAll('.macro-stat-val')[0];
  const fatsEl = document.querySelectorAll('.macro-stat-val')[1];
  const carbsEl = document.querySelectorAll('.macro-stat-val')[2];

  if (avgCalEl) avgCalEl.textContent = stats.avgCalories || 0;
  if (goalEl) goalEl.textContent = stats.goal || 2000;
  if (proteinEl) proteinEl.textContent = (stats.avgProtein || 0) + 'г';
  if (fatsEl) fatsEl.textContent = (stats.avgFats || 0) + 'г';
  if (carbsEl) carbsEl.textContent = (stats.avgCarbs || 0) + 'г';
}

// AI аналитика — прогноз веса
window.loadProgressAnalysis = async function() {
  const identity = getClientIdentity();
  console.log('[ai-weight] Запрос прогноза веса, externalId:', identity.externalId);

  try {
    const result = await apiJson('/api/ai/weight-forecast', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
      }),
    });

    console.log('[ai-weight] Результат прогноза:', result);
    return result;

  } catch (error) {
    console.error('[ai-weight] Ошибка загрузки прогноза:', error);
    return {
      error: error.message,
      ai_analysis: "Не удалось загрузить прогноз. Попробуйте позже.",
      fallback: true,
    };
  }
};

// Обработчик кнопки ИИ аналитики
async function handleAiForecast() {
  const btn = document.querySelector('[data-ai-forecast]');
  const btnText = document.getElementById('ai-forecast-text');
  const resultDiv = document.getElementById('ai-forecast-result');

  if (!btn || !btnText || !resultDiv) {
    console.error('[ai-forecast] Элементы не найдены');
    return;
  }

  if (!appState.userData) {
    console.error('[ai-forecast] Пользователь не найден');
    resultDiv.innerHTML = `<div style="color:#ef4444;">Ошибка: Пользователь не найден</div>`;
    return;
  }

  // Проверка premium
  if (!appState.userData.premium) {
    console.log('[ai-forecast] Блокировка: требуется Premium');
    showNotification('🔒 ИИ аналитика доступна только Premium пользователям', 'warning');
    return;
  }

  btn.disabled = true;
  btnText.textContent = 'АНАЛИЗИРУЮ…';
  
  try {
    const result = await window.loadProgressAnalysis();

    if (result.error) {
      resultDiv.innerHTML = `<div style="color:#ef4444;">Ошибка: ${result.error}</div>`;
    } else if (result.ai_analysis) {
      // Преобразуем Markdown в простой HTML
      let html = result.ai_analysis
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/^\* (.*$)/gim, '<li>$1</li>')
        .replace(/^- (.*$)/gim, '<li>$1</li>')
        .replace(/\n/g, '<br>');

      const fallbackBadge = result.fallback
        ? '<div style="color:#f97316;font-size:12px;margin-top:8px;">⚠️ AI временно недоступен, показан математический прогноз</div>'
        : '';

      resultDiv.innerHTML = `
        <div class="ai-analysis-result" style="text-align:left; line-height:1.6; font-size:14px; padding:12px; background:rgba(99,102,241,0.08); border-radius:8px;">
          ${html}
          ${fallbackBadge}
        </div>`;
    } else {
      resultDiv.innerHTML = `<div style="color:#8a95a8;">Прогноз недоступен</div>`;
    }
  } catch (error) {
    console.error('[ai-forecast] Ошибка:', error);
    resultDiv.innerHTML = `<div style="color:#ef4444;">Ошибка соединения</div>`;
  } finally {
    btn.disabled = false;
    btnText.textContent = 'ПОЛУЧИТЬ ПРОГНОЗ';
  }
}

function drawStatsChart(stats, view) {
  const canvas = document.getElementById('stats-chart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 20, right: 20, bottom: 30, left: 20 };
  
  // Очищаем canvas
  ctx.clearRect(0, 0, width, height);
  
  const chartData = stats.chartData || [];
  if (chartData.length === 0) {
    // Рисуем заглушку "нет данных"
    ctx.fillStyle = '#8a95a8';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Нет данных за период', width / 2, height / 2);
    return;
  }
  
  // Определяем тип графика и метки
  const isYear = stats.period === 'year';
  const isCalories = view === 'calories';
  
  const labels = isYear 
    ? ['4', '5', '6', '7', '8', '9', '10', '11', '12', '1', '2', '3']
    : ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
  
  const dataPoints = isYear ? chartData.slice(0, 12) : chartData;
  
  // Получаем значения
  const values = dataPoints.map(d => d.calories);
  const maxValue = Math.max(...values, 100);
  
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const barWidth = chartWidth / dataPoints.length * 0.6;
  
  if (isCalories) {
    // 🔥 ЛИНЕЙНЫЙ ГРАФИК (калории)
    const pointSpacing = chartWidth / (dataPoints.length - 1 || 1);
    
    // Рисуем сетку (горизонтальные линии)
    ctx.strokeStyle = '#232b3a';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }
    
    // Рисуем плавную кривую
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Создаём кривую через точки
    ctx.beginPath();
    dataPoints.forEach((point, i) => {
      const x = padding.left + i * pointSpacing;
      const y = padding.top + chartHeight - (point.calories / maxValue) * chartHeight;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        // Используем кривые Безье для плавности
        const prevPoint = dataPoints[i - 1];
        const prevX = padding.left + (i - 1) * pointSpacing;
        const prevY = padding.top + chartHeight - (prevPoint.calories / maxValue) * chartHeight;
        
        const cp1x = prevX + (x - prevX) / 2;
        const cp1y = prevY;
        const cp2x = prevX + (x - prevX) / 2;
        const cp2y = y;
        
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
      }
    });
    ctx.stroke();
    
    // Заполняем область под графиком
    ctx.lineTo(padding.left + (dataPoints.length - 1) * pointSpacing, padding.top + chartHeight);
    ctx.lineTo(padding.left, padding.top + chartHeight);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    gradient.addColorStop(0, 'rgba(74, 222, 128, 0.3)');
    gradient.addColorStop(1, 'rgba(74, 222, 128, 0.05)');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Рисуем точки на графике
    dataPoints.forEach((point, i) => {
      const x = padding.left + i * pointSpacing;
      const y = padding.top + chartHeight - (point.calories / maxValue) * chartHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#4ade80';
      ctx.fill();
    });
    
  } else {
    // 📊 СТОЛБЧАТЫЙ ГРАФИК (макросы)
    const barWidth = chartWidth / dataPoints.length * 0.6;
    const barSpacing = chartWidth / dataPoints.length;
    
    dataPoints.forEach((point, i) => {
      const x = padding.left + i * barSpacing + (barSpacing - barWidth) / 2;
      
      // Считаем высоту каждого компонента
      const totalMacros = point.protein + point.fats + point.carbs;
      const maxTotal = Math.max(...dataPoints.map(d => d.protein + d.fats + d.carbs), 1);
      
      const proteinHeight = (point.protein / maxTotal) * chartHeight;
      const fatsHeight = (point.fats / maxTotal) * chartHeight;
      const carbsHeight = (point.carbs / maxTotal) * chartHeight;
      
      const baseY = padding.top + chartHeight;
      
      // Рисуем столбец снизу вверх: белки (зелёный), жиры (оранжевый), углеводы (синий)
      // Белки
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x, baseY - proteinHeight, barWidth, proteinHeight);
      
      // Жиры
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x, baseY - proteinHeight - fatsHeight, barWidth, fatsHeight);
      
      // Углеводы
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(x, baseY - proteinHeight - fatsHeight - carbsHeight, barWidth, carbsHeight);
    });
  }
  
  // Рисуем подписи оси X
  ctx.fillStyle = '#8a95a8';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  
  dataPoints.forEach((_, i) => {
    const x = padding.left + i * (chartWidth / (dataPoints.length - 1 || 1));
    const barX = padding.left + i * (chartWidth / dataPoints.length) + (chartWidth / dataPoints.length - barWidth) / 2 + barWidth / 2;
    
    const labelX = isCalories ? x : barX;
    const labelY = height - padding.bottom + 5;
    
    ctx.fillText(labels[i] || '', labelX, labelY);
  });
}

window.setPremiumTab = function(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  event.target.closest('.tab').classList.add('active');
  renderTariffs(tab);
};

function renderTariffs(tab) {
  const tariffs = {
    stars: [
      { name: "Базовый", desc: "1 месяц доступа", amount: 99, period: "⭐", recommended: false },
      { name: "Лучшая цена", desc: "12 месяцев доступа", amount: 999, period: "⭐", recommended: true },
    ],
    ton: [
      { name: "Базовый", desc: "1 месяц доступа", amount: 1, period: "TON 💎", recommended: false },
      { name: "Лучшая цена", desc: "12 месяцев доступа", amount: 9, period: "TON 💎", recommended: true },
    ],
  };

  const container = document.getElementById("tariffList");
  if (!container) return;

  container.innerHTML = tariffs[tab].map(t => `
    <div class="tariff-card">
      <div class="tariff-info">
        <div class="tariff-name">
          ${t.name}
          ${t.recommended ? '<span class="badge">СОВЕТУЕМ</span>' : ''}
        </div>
        <p class="tariff-desc">${t.desc}</p>
      </div>
      <div class="tariff-action">
        <div class="tariff-price">
          <div class="tariff-amount">${t.amount} ${t.period}</div>
        </div>
        <button class="buy-btn" onclick="buyTariff('${tab}', ${t.amount})">→</button>
      </div>
    </div>
  `).join("");
}

window.buyTariff = async function(tab, amount) {
  const tg = window.Telegram?.WebApp;

  if (tab === "stars" && tg?.openInvoice) {
    tg.openInvoice(`https://t.me/eathwm_bot?start=stars_${amount}`);
    return;
  }

  if (tab === "ton") {
    // Проверяем подключение кошелька
    if (!window.tonConnectUI) {
      showNotification('❌ TON Connect не инициализирован', 'error');
      return;
    }

    if (!window.tonConnectUI.connected) {
      showNotification('⚠️ Сначала подключите TON кошелёк', 'warning');
      // Открываем модалку подключения
      await window.tonConnectUI.openModal();
      return;
    }

    try {
      // Получаем адрес получателя из backend
      const addressResponse = await fetch('/api/premium/ton-address');
      const { address: recipientAddress } = await addressResponse.json();

      if (!recipientAddress || recipientAddress.startsWith('EQD000') || recipientAddress.includes('ВАШ_АДРЕС')) {
        showNotification('❌ TON кошелёк не настроен на сервере', 'error');
        return;
      }

      // Определяем количество дней подписки
      let days = 30;
      if (amount === 9) days = 365;
      else if (amount === 2.5) days = 90;
      else if (amount === 4.5) days = 180;

      // Конвертируем TON в nanoTON (1 TON = 1,000,000,000 nanoTON)
      const nanoAmount = Math.floor(amount * 1000000000).toString();

      showNotification('💎 Подготовка транзакции...', 'info');

      // Отправляем транзакцию через TON Connect
      const transaction = {
        validUntil: Math.floor(Date.now() / 1000) + 600, // 10 минут
        messages: [
          {
            address: recipientAddress,
            amount: nanoAmount
          }
        ]
      };

      const result = await window.tonConnectUI.sendTransaction(transaction);
      console.log('[TON] Transaction sent:', result);

      showNotification('⏳ Транзакция отправлена, ожидаем подтверждения...', 'info');

      // Получаем hash транзакции из result.boc
      const txHash = result.boc ? await getTxHashFromBoc(result.boc) : null;

      if (!txHash) {
        showNotification('❌ Не удалось получить hash транзакции', 'error');
        return;
      }

      // Ждём подтверждения транзакции (проверяем каждые 3 секунды, максимум 30 секунд)
      let attempts = 0;
      const maxAttempts = 10;

      const checkInterval = setInterval(async () => {
        attempts++;

        try {
          // Активируем Premium на backend
          const identity = getClientIdentity();
          const activateResponse = await fetch('/api/premium/activate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              external_id: identity.externalId,
              days: days,
              payment_method: 'ton',
              transaction_hash: txHash
            })
          });

          if (activateResponse.ok) {
            clearInterval(checkInterval);
            const data = await activateResponse.json();

            // Обновляем данные пользователя
            if (window.appState && window.appState.userData) {
              window.appState.userData.premium = true;
              window.appState.userData.premiumDaysLeft = data.premiumDaysLeft || days;
              window.appState.userData.premiumExpiresOn = data.premiumExpiresOn;
            }

            showNotification('✅ Premium активирован! Спасибо за покупку!', 'success');
            render();
          } else if (attempts >= maxAttempts) {
            clearInterval(checkInterval);
            showNotification('⏱️ Транзакция ещё обрабатывается. Premium будет активирован автоматически.', 'warning');
          }
        } catch (error) {
          if (attempts >= maxAttempts) {
            clearInterval(checkInterval);
            console.error('[TON] Activation check error:', error);
            showNotification('⚠️ Проверьте статус Premium через несколько минут', 'warning');
          }
        }
      }, 3000);

    } catch (error) {
      console.error('[TON] Payment error:', error);
      if (error.message && error.message.includes('user reject')) {
        showNotification('❌ Транзакция отменена', 'error');
      } else {
        showNotification('❌ Ошибка оплаты: ' + (error.message || 'Неизвестная ошибка'), 'error');
      }
    }
    return;
  }

  // Fallback для других методов
  alert(`Открываем оплату ${amount} ${tab === "stars" ? "⭐" : "TON"}`);
};

// Вспомогательная функция для извлечения hash из BOC
async function getTxHashFromBoc(boc) {
  try {
    // Простое извлечение hash из BOC (первые 32 байта после декодирования)
    const bocBytes = atob(boc);
    let hash = '';
    for (let i = 0; i < Math.min(32, bocBytes.length); i++) {
      hash += bocBytes.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return hash || boc.substring(0, 64); // Fallback на первые 64 символа BOC
  } catch (e) {
    console.error('[TON] Hash extraction error:', e);
    return boc.substring(0, 64); // Используем часть BOC как hash
  }
}

async function handleOnboardingNext() {
  console.log('[onboarding] handleOnboardingNext вызвана, текущий шаг:', appState.onboardingStep);
  
  if (appState.onboardingStep < 5) {
    appState.onboardingStep += 1;
    console.log('[onboarding] Переход на шаг:', appState.onboardingStep);
    render();
    return;
  }
  
  // Шаг 5 - последний, выполняем запрос к API
  console.log('[onboarding] Шаг 5 - выполняем запрос к API');
  
  const nicknameInput = document.getElementById("onb-nickname");
  const nickname = nicknameInput?.value?.trim() || appState.onboardingForm.nickname.trim();
  console.log('[onboarding] Nickname:', nickname, 'nicknameInput:', nicknameInput ? 'есть' : 'нет');
  
  if (!nickname) {
    console.log('[onboarding] Nickname пустой');
    appState.onboardingError = "Пожалуйста, введите имя";
    notify("Пожалуйста, введите имя");
    render();
    document.getElementById("onb-nickname")?.focus();
    return;
  }
  
  console.log('[onboarding] Отправка данных на сервер...');
  appState.onboardingError = "";
  appState.onboardingForm.nickname = nickname;
  const identity = getClientIdentity();

  try {
    const user = await apiJson("/api/onboarding", {
      method: "POST",
      body: JSON.stringify({
        external_id: identity.externalId,
        telegram_username: identity.telegramUsername,
        telegram_first_name: identity.telegramFirstName,
        nickname: appState.onboardingForm.nickname,
        age: appState.onboardingForm.age,
        height: appState.onboardingForm.height,
        weight: appState.onboardingForm.weight,
        gender: appState.onboardingForm.gender,
        goal: appState.onboardingForm.goal,
        activity: appState.onboardingForm.activity,
        target_weight: appState.onboardingForm.targetWeight,
      }),
    });
    console.log('[onboarding] Успешно сохранено, переход на calorieCalc');
    syncUserState(user);
    appState.screen = "calorieCalc";
    render();
  } catch (error) {
    console.error('[onboarding] Ошибка при сохранении:', error);
    notify("Не удалось сохранить анкету");
  }
}

function buildUserData(form) {
  const bmr = form.gender === "M"
    ? 10 * form.weight + 6.25 * form.height - 5 * form.age + 5
    : 10 * form.weight + 6.25 * form.height - 5 * form.age - 161;
  const tdee = bmr * form.activity;
  let dailyCalories = tdee;
  if (form.goal === "lose") dailyCalories -= 400;
  if (form.goal === "gain") dailyCalories += 400;
  const minCalories = form.gender === "M" ? 1500 : 1200;
  dailyCalories = Math.max(minCalories, dailyCalories);
  const dailyProtein = Math.round(form.weight * 1.6);
  const dailyFats = Math.round((dailyCalories * 0.3) / 9);
  const dailyCarbs = Math.round((dailyCalories - dailyProtein * 4 - dailyFats * 9) / 4);
  const today = new Date().toISOString().split("T")[0];
  const tgUser = tg?.initDataUnsafe?.user;
  return {
    id: String(tgUser?.id || Date.now()),
    nickname: form.nickname,
    age: form.age,
    height: form.height,
    weight: form.weight,
    gender: form.gender,
    goal: form.goal,
    activity: form.activity,
    targetWeight: form.targetWeight,
    startWeight: form.weight,
    createdAt: new Date().toISOString(),
    premium: false,
    premiumDaysLeft: 0,
    waterIntake: 0,
    eatCoins: 0,
    dailyCalories: Math.round(dailyCalories),
    dailyProtein,
    dailyFats,
    dailyCarbs,
    eatenCalories: 0,
    eatenProtein: 0,
    eatenFats: 0,
    eatenCarbs: 0,
    streakDays: 0,
    meals: [],
    completedQuests: [],
    favorites: [],
    bodyMeasurements: [],
    weights: [{ date: today, weight: form.weight }],
    completedIntro: false,
  };
}

async function addSelectedMeal() {
  if (!appState.userData || !appState.kitchen.selectedFoodId) return;

  try {
    const user = await apiJson("/api/meals", {
      method: "POST",
      body: JSON.stringify({
        external_id: appState.userData.id,
        food_id: appState.kitchen.selectedFoodId,
        category: appState.kitchen.category,
        quantity: appState.kitchen.quantity,
      }),
    });
    syncUserState(user);
    appState.kitchen = { step: 0, category: "lunch", query: "", selectedFoodId: null, quantity: 1 };
    appState.screen = "home";
    notify("Прием пищи добавлен");
    render();
  } catch (error) {
    console.error(error);
    notify("Не удалось добавить прием пищи");
  }
}

function syncTelegramUi() {
  if (!tg) return;
  
  // Проверяем версию Telegram WebApp (BackButton доступен с 7.0+)
  const webAppVersion = tg.version || '6.0';
  const supportsBackButton = parseFloat(webAppVersion) >= 7.0;
  
  if (supportsBackButton && tg.BackButton) {
    tg.BackButton.offClick(handleTelegramBack);
    const shouldShowBack = !["home", "onboarding", "calorieCalc"].includes(appState.screen);
    if (shouldShowBack) {
      tg.BackButton.show();
      tg.BackButton.onClick(handleTelegramBack);
    } else {
      tg.BackButton.hide();
    }
  }
}

function handleTelegramBack() {
  if (appState.screen === "smartKitchen") {
    appState.screen = "home";
  } else if (appState.screen === "recipes" && appState.selectedRecipeId) {
    appState.selectedRecipeId = null;
  } else {
    appState.screen = "home";
  }
  render();
}

function notify(message) {
  if (tg) {
    try {
      tg.showPopup({ title: "EathWM", message, buttons: [{ type: "ok" }] });
      return;
    } catch (e) {
      // showPopup не поддерживается в этой версии Telegram
    }
  }
  window.alert(message);
}

function showRateLimitWarning() {
  const message = "⚠️ Лимит бесплатных AI-запросов исчерпан\n\n📸 Попробуйте завтра или введите КБЖУ вручную\n\n✅ Данные блюда сохранены";
  if (tg) {
    try {
      tg.showPopup({ title: "AI недоступен", message, buttons: [{ type: "ok" }] });
      return;
    } catch (e) {
      // showPopup не поддерживается
    }
  }
  window.alert(message);
}

function calculateBmi(weight, height) {
  const value = +(weight / ((height / 100) * (height / 100))).toFixed(1);
  let status, color;
  if (value < 18.5) { status = 'Дефицит'; color = '#6366f1'; }
  else if (value < 25) { status = 'Норма'; color = '#4ade80'; }
  else if (value < 30) { status = 'Избыток'; color = '#f97316'; }
  else { status = 'Ожирение'; color = '#ef4444'; }
  return { value, status, color };
}

function mealCategoryLabel(category) {
  return {
    breakfast: "🌅 Завтрак",
    lunch: "🍽 Обед",
    dinner: "🌙 Ужин",
    snack: "🍎 Перекус",
  }[category];
}

function activityDescription(value) {
  return {
    "1.2": "Минимум движения в течение дня",
    "1.375": "1-3 тренировки в неделю",
    "1.55": "3-5 тренировок в неделю",
    "1.725": "Почти каждый день активность",
  }[value];
}

function difficultyLabel(value) {
  return {
    easy: "Легко",
    medium: "Средне",
    hard: "Сложно",
  }[value];
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

/**
 * Рассчитать Nutri-Score на фронтенде (для предпросмотра)
 * @param {number} calories - калории
 * @param {number} protein - белки (г)
 * @param {number} fats - жиры (г)
 * @param {number} carbs - углеводы (г)
 * @param {string} goal - цель пользователя
 * @returns {{score: number, grade: string, health_icon: string, reasons: string[]}}
 */
function calculateNutriScore(calories, protein, fats, carbs, goal = 'maintain') {
  let baseScore = 5.0;
  const reasons = [];

  // 1. Оценка баланса БЖУ
  const totalMacros = protein + fats + carbs;
  if (totalMacros > 0) {
    const proteinRatio = protein / totalMacros;
    const fatsRatio = fats / totalMacros;
    const carbsRatio = carbs / totalMacros;

    if (0.20 <= proteinRatio && proteinRatio <= 0.40) {
      baseScore += 1.0;
      reasons.push('✅ Хорошее количество белка');
    } else if (proteinRatio < 0.10) {
      // Не штрафуем сильно за низкий белок если это фрукты/овощи
      if (calories < 100 && carbs > 20) {
        baseScore += 0.3;
        reasons.push('🍎 Натуральный продукт');
      } else {
        baseScore -= 0.5;
        reasons.push('⚠️ Мало белка');
      }
    }

    if (0.15 <= fatsRatio && fatsRatio <= 0.40) {
      baseScore += 0.5;
      reasons.push('✅ Сбалансированные жиры');
    } else if (fatsRatio > 0.50) {
      baseScore -= 0.5;
      reasons.push('⚠️ Много жиров');
    }

    if (0.30 <= carbsRatio && carbsRatio <= 0.60) {
      baseScore += 0.5;
      reasons.push('✅ Нормальные углеводы');
    } else if (carbsRatio > 0.70 && calories < 100) {
      // Не штрафуем за высокоуглеводные низкокалорийные продукты (фрукты)
      baseScore += 0.3;
      reasons.push('🍎 Натуральные углеводы');
    }
  }

  // 2. Оценка калорийности
  if (30 <= calories && calories <= 200) {
    baseScore += 1.0;
    reasons.push('✅ Умеренная калорийность');
  } else if (calories > 350) {
    baseScore -= 1.0;
    reasons.push('⚠️ Высокая калорийность');
  } else if (calories < 30) {
    baseScore += 0.5;
    reasons.push('✅ Низкая калорийность');
  }

  // 3. Коррекция по цели
  if (goal === 'lose') {
    if (calories <= 150 && protein >= 15) {
      baseScore += 1.0;
      reasons.push('🎯 Отлично для похудения');
    } else if (calories <= 100 && carbs > 15) {
      // Фрукты/овощи хороши для похудения
      baseScore += 0.5;
      reasons.push('🎯 Хорошо для похудения');
    } else if (calories > 300) {
      baseScore -= 0.5;
      reasons.push('⚠️ Многовато для похудения');
    }
  } else if (goal === 'gain') {
    if (calories >= 150 && protein >= 20) {
      baseScore += 1.0;
      reasons.push('🎯 Отлично для набора массы');
    } else if (calories < 50) {
      baseScore -= 0.3;
      reasons.push('⚠️ Мало калорий для набора');
    }
  }

  // 4. Качество продукта
  if (protein >= 20 && carbs <= 10) {
    baseScore += 0.5;
    reasons.push('💪 Высокобелковый продукт');
  }

  // Натуральные углеводы (фрукты, овощи)
  if (carbs >= 15 && protein >= 0.3 && calories < 120) {
    baseScore += 0.5;
    reasons.push('🥗 Натуральные витамины');
  }

  // Ограничиваем от 1 до 10
  const finalScore = Math.max(1, Math.min(10, Math.round(baseScore)));

  // Буквенная оценка
  let grade, healthIcon;
  if (finalScore >= 9) {
    grade = 'A';
    healthIcon = '💚';
  } else if (finalScore >= 7) {
    grade = 'B';
    healthIcon = '💚';
  } else if (finalScore >= 5) {
    grade = 'C';
    healthIcon = '💛';
  } else if (finalScore >= 3) {
    grade = 'D';
    healthIcon = '🧡';
  } else {
    grade = 'E';
    healthIcon = '❤️';
  }

  return {
    score: finalScore,
    grade,
    health_icon: healthIcon,
    reasons: reasons.length > 0 ? reasons : ['⚖️ Сбалансированный продукт'],
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function handleConnectWallet() {
  // TON Connect - открываем модалку выбора кошелька
  if (window.tonConnectUI) {
    window.tonConnectUI.openModal();
  } else {
    console.error('[TON] TON Connect UI not initialized');
  }
}

// TON Connect инициализация
async function initTonConnect() {
  try {
    window.tonConnectUI = new TON_CONNECT_UI.TonConnectUI({
      manifestUrl: '/tonconnect-manifest.json',
      buttonRootId: null
    });

    // Подписка на изменение статуса кошелька
    window.tonConnectUI.onStatusChange(async (wallet) => {
      if (wallet) {
        const address = wallet.account.address;
        console.log('[TON] Wallet connected:', address);
        
        // Сохраняем адрес на backend
        try {
          const externalId = window.appState?.userData?.id || localStorage.getItem('eathwm_client_id');
          if (externalId) {
            await fetch('/api/wallet/connect', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ external_id: externalId, address: address })
            });
          }
        } catch (e) {
          console.error('[TON] Failed to save wallet address:', e);
        }
        
        // Обновляем состояние
        if (window.appState) {
          window.appState.walletAddress = address;
        }
        
        // Перерисовываем интерфейс
        if (typeof render === 'function') {
          render();
        }
      } else {
        console.log('[TON] Wallet disconnected');
        if (window.appState) {
          window.appState.walletAddress = null;
        }
        if (typeof render === 'function') {
          render();
        }
      }
    });

    // Проверяем уже подключённый кошелёк
    if (window.tonConnectUI.connected) {
      window.appState = window.appState || {};
      window.appState.walletAddress = window.tonConnectUI.account?.address;
    }

    console.log('[TON] TON Connect initialized');
  } catch (error) {
    console.error('[TON] Init error:', error);
  }
}

// Отключение кошелька
async function handleDisconnectWallet() {
  try {
    if (window.tonConnectUI && window.tonConnectUI.connected) {
      await window.tonConnectUI.disconnect();
      if (window.appState) {
        window.appState.walletAddress = null;
      }
      if (typeof render === 'function') {
        render();
      }
    }
  } catch (error) {
    console.error('[TON] Disconnect error:', error);
  }
}

// Делаем функции глобальными
window.handleConnectWallet = handleConnectWallet;
window.handleDisconnectWallet = handleDisconnectWallet;
window.initTonConnect = initTonConnect;

// Запускаем инициализацию при загрузке
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTonConnect);
} else {
  initTonConnect();
}

function hashCode(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return hash;
}

// ============================================
// WORKOUT DIARY SCREEN
// ============================================

async function loadWorkouts() {
  const identity = getClientIdentity();
  try {
    const data = await apiJson(`/api/workouts?external_id=${identity.externalId}`);
    appState.workouts = data.workouts || [];
  } catch (error) {
    console.error('[workouts] Ошибка загрузки:', error);
    appState.workouts = [];
  }
}

async function handleAddWorkout(exerciseName, sets, reps, weight, duration, notes) {
  const identity = getClientIdentity();
  try {
    const user = await apiJson('/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        exercise_name: exerciseName,
        sets: parseInt(sets) || 0,
        reps: parseInt(reps) || 0,
        weight: parseFloat(weight) || 0,
        duration_minutes: parseInt(duration) || 0,
        notes: notes || '',
      }),
    });
    syncUserState(user);
    await loadWorkouts();
    appState.workoutModalOpen = false;
    appState.workoutExerciseModalOpen = false;
    appState.lastWorkoutModalOpen = appState.workoutModalOpen;
    appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
    updateModalsOnly();
    notify('✅ Тренировка добавлена!');
  } catch (error) {
    console.error('[workout] Ошибка добавления:', error);
    notify('Не удалось добавить тренировку');
  }
}

async function handleDeleteWorkout(workoutId) {
  const identity = getClientIdentity();
  try {
    const user = await apiJson('/api/workouts', {
      method: 'DELETE',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    syncUserState(user);
    await loadWorkouts();
    render();
    notify('✅ Тренировка удалена!');
  } catch (error) {
    console.error('[workout] Ошибка удаления:', error);
    notify('Не удалось удалить тренировку');
  }
}

async function loadWorkoutHistory() {
  const identity = getClientIdentity();
  try {
    const data = await apiJson(`/api/workout/history?external_id=${identity.externalId}`);
    console.log('[workout-history] Загружено тренировок:', data.workouts?.length || 0);
    appState.workouts = data.workouts || [];
  } catch (error) {
    console.error('[workout-history] Ошибка загрузки:', error);
    appState.workouts = [];
  }
}

async function loadWorkoutDetails(workoutId) {
  const identity = getClientIdentity();
  try {
    const data = await apiJson(`/api/workout/${workoutId}?external_id=${identity.externalId}`);
    return data;
  } catch (error) {
    console.error('[workout-details] Ошибка загрузки:', error);
    return null;
  }
}

function renderWorkoutScreen() {
  const workouts = appState.workouts;
  const isLoading = workouts === null || workouts === undefined;
  const isEmpty = Array.isArray(workouts) && workouts.length === 0;

  console.log('[renderWorkoutScreen] workouts:', workouts, 'isLoading:', isLoading, 'isEmpty:', isEmpty);
  console.log('[renderWorkoutScreen] Array.isArray:', Array.isArray(workouts), 'length:', workouts?.length);

  return `
    <section class="screen screen-workout-diary">
      <div class="header">
        <h1>Дневник</h1>
        <div class="header-actions">
          <button class="time-icon-btn workout-timer-btn" onclick="window.startNewWorkout()">⏱</button>
        </div>
      </div>

      <div class="workout-section-title">История</div>

      ${isLoading ? `
        <div class="workout-empty-state">
          <div class="workout-empty-icon">⏳</div>
          <div class="workout-empty-text">Загрузка...</div>
        </div>
      ` : isEmpty ? `
        <div class="workout-empty-state">
          <div class="workout-empty-icon">🏋️</div>
          <div class="workout-empty-text">Пока нет тренировок</div>
          <div class="workout-create-first" onclick="window.startNewWorkout()">СОЗДАТЬ ПЕРВУЮ</div>
        </div>
      ` : `
        <div class="workout-history-list">
          ${workouts.map(w => {
            const date = new Date(w.created_at);
            const formattedDate = date.toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit', year: '2-digit'});
            const totalWeight = Math.round(w.total_weight || 0);
            return `
              <div class="workout-history-card" onclick="event.stopPropagation(); window.openWorkoutDetail('${w.id}')">
                <div class="workout-history-info">
                  <div class="workout-history-name">${escapeHtml(w.name || 'Тренировка')}</div>
                  <div class="workout-history-date">${formattedDate}</div>
                </div>
                <div class="workout-history-volume">${totalWeight} кг</div>
                <div class="workout-history-arrow">→</div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </section>
  `;
}

function renderWorkoutActiveScreen() {
  const workout = appState.currentWorkoutDetail;
  if (!workout) return renderWorkoutScreen();

  const exercises = workout.exercises || [];

  return `
    <section class="screen screen-workout-active">
      <div class="header">
        <h1 class="workout-active-title">${escapeHtml(workout.name || 'Новая тренировка')}</h1>
      </div>

      <div class="workout-exercises-container">
        ${exercises.length === 0 ? `
          <div class="workout-empty-state" style="margin: 20px 0;">
            <div class="workout-empty-icon">📝</div>
            <div class="workout-empty-text">Нет упражнений</div>
            <div class="workout-empty-hint">Добавьте первое упражнение</div>
          </div>
        ` : exercises.map(ex => {
          const sets = ex.sets || [];
          return `
            <div class="workout-exercise-card" data-exercise-id="${ex.id}">
              <div class="workout-exercise-card-header">
                <span class="workout-exercise-card-name">${escapeHtml(ex.name)}</span>
                <button class="workout-exercise-trash-btn" onclick="window.deleteExercise('${ex.id}')">🗑</button>
              </div>
              <div class="workout-sets-table">
                <div class="workout-sets-header-row">
                  <div class="workout-sets-col workout-sets-col-hash">#</div>
                  <div class="workout-sets-col workout-sets-col-weight">ВЕС (КГ)</div>
                  <div class="workout-sets-col workout-sets-col-reps">ПОВТ</div>
                  <div class="workout-sets-col workout-sets-col-check">✓</div>
                </div>
                <div class="workout-sets-body">
                  ${sets.map((s, idx) => `
                    <div class="workout-set-row" data-set-id="${s.id}">
                      <div class="workout-sets-col workout-sets-col-hash">${idx + 1}</div>
                      <div class="workout-sets-col workout-sets-col-weight">
                        <input type="text" class="workout-weight-input"
                          value="${s.weight ?? 0}" data-set-id="${s.id}" data-field="weight" />
                      </div>
                      <div class="workout-sets-col workout-sets-col-reps">
                        <input type="text" class="workout-reps-input"
                          value="${s.reps ?? 0}" data-set-id="${s.id}" data-field="reps" />
                      </div>
                      <div class="workout-sets-col workout-sets-col-check">
                        <div class="workout-set-checkbox-btn ${s.is_done ? 'done' : ''}"
                             onclick="window.toggleSetDone('${s.id}', this)">
                          ${s.is_done ? '✓' : ''}
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              <button class="workout-add-set-btn" onclick="window.addSetToExercise('${ex.id}')">+ ПОДХОД</button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="workout-bottom-actions">
        <button class="workout-add-exercise-btn" onclick="window.openAddExerciseModal()">
          + УПРАЖНЕНИЕ
        </button>
      </div>

      <button class="workout-finish-btn-large" onclick="window.finishWorkout()">ЗАВЕРШИТЬ ТРЕНИРОВКУ</button>
      <div class="workout-cancel-text" onclick="window.cancelWorkout()">ОТМЕНИТЬ ТРЕНИРОВКУ</div>
    </section>
  `;
}

function renderWorkoutEditScreen() {
  const workout = appState.currentWorkoutDetail;
  if (!workout) return renderWorkoutScreen();

  const exercises = workout.exercises || [];

  return `
    <section class="screen screen-workout-edit">
      <div class="header">
        <input type="text" class="workout-edit-title-input" id="workout-edit-title" value="${escapeHtml(workout.name || 'Тренировка')}" />
      </div>

      <div class="workout-exercises-container">
        ${exercises.length === 0 ? `
          <div class="workout-empty-state" style="margin: 20px 0;">
            <div class="workout-empty-icon">📝</div>
            <div class="workout-empty-text">Нет упражнений</div>
          </div>
        ` : exercises.map(ex => {
          const sets = ex.sets || [];
          return `
            <div class="workout-exercise-card" data-exercise-id="${ex.id}">
              <div class="workout-exercise-card-header">
                <span class="workout-exercise-card-name">${escapeHtml(ex.name)}</span>
                <button class="workout-exercise-trash-btn" onclick="window.deleteExercise('${ex.id}')">🗑</button>
              </div>
              <div class="workout-sets-table">
                <div class="workout-sets-header-row">
                  <div class="workout-sets-col workout-sets-col-hash">#</div>
                  <div class="workout-sets-col workout-sets-col-weight">ВЕС (КГ)</div>
                  <div class="workout-sets-col workout-sets-col-reps">ПОВТ</div>
                  <div class="workout-sets-col workout-sets-col-check">✓</div>
                </div>
                <div class="workout-sets-body">
                  ${sets.map((s, idx) => `
                    <div class="workout-set-row" data-set-id="${s.id}">
                      <div class="workout-sets-col workout-sets-col-hash">${idx + 1}</div>
                      <div class="workout-sets-col workout-sets-col-weight">
                        <input type="text" class="workout-weight-input"
                          value="${s.weight ?? 0}" data-set-id="${s.id}" data-field="weight" />
                      </div>
                      <div class="workout-sets-col workout-sets-col-reps">
                        <input type="text" class="workout-reps-input"
                          value="${s.reps ?? 0}" data-set-id="${s.id}" data-field="reps" />
                      </div>
                      <div class="workout-sets-col workout-sets-col-check">
                        <div class="workout-set-checkbox-btn ${s.is_done ? 'done' : ''}"
                             onclick="window.toggleSetDone('${s.id}', this)">
                          ${s.is_done ? '✓' : ''}
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              <button class="workout-add-set-btn" onclick="window.addSetToExercise('${ex.id}')">+ ПОДХОД</button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="workout-edit-buttons">
        <button class="workout-cancel-edit-btn" onclick="window.cancelWorkoutEdit()">ОТМЕНА</button>
        <button class="workout-save-btn" onclick="window.saveWorkoutEdit()">СОХРАНИТЬ</button>
      </div>
    </section>
  `;
}

function renderWorkoutModal() {
  if (!appState.workoutModalOpen) return '';
  return `
    <div class="modal-backdrop open" data-close-workout-modal="1">
      <div class="modal" onclick="event.stopPropagation()">
        <h2 class="modal-title">Новая тренировка</h2>

        <div class="workout-mode-buttons">
          <button class="workout-mode-btn ai-mode-btn" onclick="window.handleWorkoutAiMode()">
            <span class="workout-mode-icon">✨</span>
            <span>AI ВВОД</span>
          </button>
          <button class="workout-mode-btn manual-mode-btn" onclick="window.handleWorkoutManualMode()">
            <span class="workout-mode-icon">+</span>
            <span>УПРАЖНЕНИЕ</span>
          </button>
        </div>

        <button class="workout-finish-btn" onclick="window.handleWorkoutFinish()">ЗАВЕРШИТЬ ТРЕНИРОВКУ</button>
        <button class="workout-cancel-btn" onclick="window.handleWorkoutCancel()">ОТМЕНИТЬ ТРЕНИРОВКУ</button>
      </div>
    </div>
  `;
}

function renderWorkoutExerciseModal() {
  if (!appState.workoutExerciseModalOpen) return '';
  return `
    <div class="modal-backdrop open" data-close-workout-exercise-modal="1">
      <div class="modal workout-exercise-modal-center">
        <h2 class="workout-exercise-modal-title-center">Новое упражнение</h2>
        <input type="text" id="workout-exercise-name" class="workout-exercise-input-center" placeholder="Название (напр. Жим лежа)" />
        <div class="workout-exercise-modal-buttons-center">
          <button class="workout-exercise-modal-cancel-center" onclick="window.handleWorkoutExerciseCancel()">ОТМЕНА</button>
          <button class="workout-exercise-modal-save-center" onclick="window.handleWorkoutExerciseSave()">СОХРАНИТЬ</button>
        </div>
      </div>
    </div>
  `;
}

function renderWorkoutDetailModal() {
  console.log('[renderWorkoutDetailModal] workoutDetailModalOpen:', appState.workoutDetailModalOpen);
  console.log('[renderWorkoutDetailModal] workoutDetailData:', appState.workoutDetailData);
  if (!appState.workoutDetailModalOpen) return '';
  const detail = appState.workoutDetailData;
  if (!detail) return '';
  console.log('[renderWorkoutDetailModal] Рендерю модалку');

  const formattedDate = detail.created_at ? new Date(detail.created_at).toLocaleDateString('ru-RU', {day: '2-digit', month: '2-digit', year: '2-digit'}) : '-';
  const totalWeight = Math.round(detail.total_weight || 0);
  const isRenameMode = appState.workoutRenameMode || false;

  const exercisesHtml = (detail.exercises || []).map(ex => {
    const setsHtml = (ex.sets || []).map(s =>
      `<span class="workout-set-badge">${Math.round(s.weight)}x${s.reps}</span>`
    ).join('');
    return `
      <div class="workout-detail-exercise">
        <div class="workout-exercise-name">${escapeHtml(ex.name)}</div>
        <div class="workout-set-badges">${setsHtml || '<span class="no-sets">нет подходов</span>'}</div>
      </div>
    `;
  }).join('');

  return `
    <div class="modal-backdrop open" data-close-workout-detail="1">
      <div class="modal workout-detail-modal" onclick="event.stopPropagation()">
        <div class="workout-detail-header">
          ${isRenameMode ? `
            <input type="text" class="workout-rename-input" id="workout-rename-input" value="${escapeHtml(detail.name || 'Тренировка')}" />
          ` : `
            <h2 class="workout-detail-title">${escapeHtml(detail.name || 'Тренировка')}</h2>
          `}
          <div class="workout-detail-header-actions">
            ${isRenameMode ? '' : `<button class="workout-rename-btn" onclick="event.stopPropagation(); window.startWorkoutRename()" title="Переименовать">🖊</button>`}
            <button class="workout-close-btn" onclick="event.stopPropagation(); window.closeWorkoutDetail()" title="Закрыть">✕</button>
          </div>
        </div>

        ${isRenameMode ? `
          <div class="workout-rename-actions">
            <button class="workout-rename-cancel" onclick="event.stopPropagation(); window.cancelWorkoutRename()">ОТМЕНА</button>
            <button class="workout-rename-save" onclick="event.stopPropagation(); window.saveWorkoutRename()">СОХРАНИТЬ</button>
          </div>
        ` : ''}

        <div class="workout-detail-cards">
          <div class="workout-detail-card">
            <div class="workout-card-label">ДАТА</div>
            <div class="workout-card-value">${formattedDate}</div>
          </div>
          <div class="workout-detail-card">
            <div class="workout-card-label">ОБЪЁМ</div>
            <div class="workout-card-value workout-card-volume">${totalWeight} кг</div>
          </div>
        </div>

        <div class="workout-detail-exercises-list">
          ${exercisesHtml || '<div class="no-exercises">Нет упражнений</div>'}
        </div>

        <div class="workout-detail-bottom-actions">
          <button class="workout-repeat-btn" onclick="event.stopPropagation(); window.repeatWorkout('${detail.id}')">
            <span>⏱</span>
            <span>ПОВТОРИТЬ</span>
          </button>
          <button class="workout-edit-btn" onclick="event.stopPropagation(); window.editWorkout('${detail.id}')" title="Редактировать">✏️</button>
          <button class="workout-delete-detail-btn" onclick="event.stopPropagation(); window.deleteWorkoutDetail('${detail.id}')" title="Удалить">🗑</button>
        </div>
      </div>
    </div>
  `;
}

// ===== ФУНКЦИИ ДЛЯ РАБОТЫ С ДНЕВНИКОМ ТРЕНИРОВОК =====

window.openWorkoutDetail = async function(workoutId) {
  console.log('[workout-detail] Открытие деталей:', workoutId);
  const identity = getClientIdentity();
  try {
    const detail = await apiJson(`/api/workout/${workoutId}?external_id=${identity.externalId}`);
    appState.workoutDetailData = detail;
    appState.workoutDetailModalOpen = true;
    appState.currentWorkoutId = workoutId;
    updateModalsOnly();
  } catch (error) {
    console.error('[workout-detail] Ошибка:', error);
    notify('Не удалось загрузить тренировку');
  }
};

window.closeWorkoutDetail = function() {
  appState.workoutDetailModalOpen = false;
  appState.workoutDetailData = null;
  updateModalsOnly();
};

window.startWorkoutRename = function() {
  appState.workoutRenameMode = true;
  updateModalsOnly();
  setTimeout(() => {
    const input = document.getElementById('workout-rename-input');
    if (input) {
      input.focus();
      input.select();
    }
  }, 50);
};

window.cancelWorkoutRename = function() {
  appState.workoutRenameMode = false;
  updateModalsOnly();
};

window.saveWorkoutRename = async function() {
  const input = document.getElementById('workout-rename-input');
  if (!input) return;
  
  const newName = input.value.trim();
  if (!newName) return;
  
  const identity = getClientIdentity();
  try {
    await apiJson(`/api/workout/${appState.workoutDetailData.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ external_id: identity.externalId, name: newName }),
    });
    appState.workoutDetailData.name = newName;
    appState.workoutRenameMode = false;
    await loadWorkoutHistory();
    updateModalsOnly();
    render();
    notify('Название обновлено');
  } catch (error) {
    console.error('[workout-rename] Ошибка:', error);
    notify('Не удалось переименовать');
  }
};

window.repeatWorkout = async function(workoutId) {
  console.log('[workout-repeat] Повтор тренировки:', workoutId);
  const identity = getClientIdentity();
  try {
    const user = await apiJson(`/api/workout/${workoutId}/repeat`, {
      method: 'POST',
      body: JSON.stringify({ external_id: identity.externalId }),
    });
    syncUserState(user);
    await loadWorkoutHistory();
    
    // Открываем новую тренировку
    const newWorkout = appState.workouts[0];
    if (newWorkout) {
      appState.currentWorkoutId = newWorkout.id;
      appState.screen = 'workoutActive';
      appState.workoutDetailModalOpen = false;
      render();
    }
    notify('Тренировка скопирована!');
  } catch (error) {
    console.error('[workout-repeat] Ошибка:', error);
    notify('Не удалось скопировать тренировку');
  }
};

window.deleteWorkoutDetail = async function(workoutId) {
  if (!confirm('Удалить эту тренировку?')) return;
  
  const identity = getClientIdentity();
  try {
    await apiJson('/api/workouts', {
      method: 'DELETE',
      body: JSON.stringify({ external_id: identity.externalId, workout_id: workoutId }),
    });
    await loadWorkoutHistory();
    appState.workoutDetailModalOpen = false;
    appState.workoutDetailData = null;
    updateModalsOnly();
    render();
    notify('Тренировка удалена');
  } catch (error) {
    console.error('[workout-delete] Ошибка:', error);
    notify('Не удалось удалить тренировку');
  }
};

// Обработчики для workout модалки (вызываются через onclick)
window.handleWorkoutAiMode = function() {
  console.log('[workout] AI режим - переход в smartKitchen');
  appState.workoutModalOpen = false;
  appState.screen = 'smartKitchen';
  appState.kitchen.step = 0;
  appState.lastWorkoutModalOpen = appState.workoutModalOpen;
  updateModalsOnly();
};

window.handleWorkoutManualMode = async function() {
  console.log('[workout] Ручной режим - добавление упражнения');
  
  // Сначала создаем новую тренировку если её нет
  if (!appState.currentWorkoutId) {
    const identity = getClientIdentity();
    try {
      const user = await apiJson('/api/workout/start', {
        method: 'POST',
        body: JSON.stringify({ external_id: identity.externalId }),
      });
      syncUserState(user);
      await loadWorkouts();
      const latestWorkout = appState.workouts[0];
      if (latestWorkout) {
        appState.currentWorkoutId = latestWorkout.id;
      }
    } catch (error) {
      console.error('[workout] Ошибка создания тренировки:', error);
      notify('Не удалось создать тренировку');
      return;
    }
  }
  
  // Открываем модальное окно для ввода названия упражнения
  appState.workoutExerciseModalOpen = true;
  appState.lastWorkoutModalOpen = appState.workoutModalOpen;
  appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
  updateModalsOnly();
};

window.handleWorkoutFinish = function() {
  console.log('[workout] Завершение тренировки');
  appState.workoutModalOpen = false;
  appState.lastWorkoutModalOpen = appState.workoutModalOpen;
  notify('Тренировка завершена!');
  updateModalsOnly();
};

window.handleWorkoutCancel = function() {
  console.log('[workout] Отмена тренировки');
  appState.workoutModalOpen = false;
  appState.lastWorkoutModalOpen = appState.workoutModalOpen;
  updateModalsOnly();
};

window.handleWorkoutExerciseCancel = function() {
  appState.workoutExerciseModalOpen = false;
  appState.lastWorkoutExerciseModalOpen = appState.workoutExerciseModalOpen;
  updateModalsOnly();
};

// Новые функции для экрана тренировок
window.startNewWorkout = async function() {
  console.log('[workout] Начало новой тренировки...');
  const identity = getClientIdentity();
  try {
    console.log('[workout] external_id:', identity.externalId);
    const user = await apiJson('/api/workout/start', {
      method: 'POST',
      body: JSON.stringify({ external_id: identity.externalId }),
    });
    console.log('[workout] Тренировка создана:', user);
    syncUserState(user);
    await loadWorkouts();
    console.log('[workout] Загружены тренировки:', appState.workouts);
    // Открываем последнюю тренировку
    const latestWorkout = appState.workouts[0];
    if (latestWorkout) {
      console.log('[workout] Открываем тренировку:', latestWorkout.id);
      appState.currentWorkoutId = latestWorkout.id;
      appState.screen = 'workoutActive';
      render();
    } else {
      console.error('[workout] Нет тренировок после создания!');
    }
  } catch (error) {
    console.error('[workout] Ошибка начала тренировки:', error);
    notify('Не удалось начать тренировку');
  }
};

window.openWorkout = function(workoutId) {
  console.log('[workout] Открытие тренировки:', workoutId);
  appState.currentWorkoutId = workoutId;
  appState.screen = 'workoutActive';
  render();
};

window.addSet = async function() {
  console.log('[workout] Добавление подхода');
  const workoutId = appState.currentWorkoutId;
  const identity = getClientIdentity();
  
  // Получаем значения из инпутов
  const weightInput = document.getElementById('set-weight-1');
  const repsInput = document.getElementById('set-reps-1');
  
  if (!weightInput || !repsInput) {
    // Создаем новый подход
    const setsContainer = document.getElementById('workout-sets-container');
    if (setsContainer) {
      const setIndex = setsContainer.children.length + 1;
      const newSetHtml = `
        <div class="workout-set-row" data-set-index="${setIndex}">
          <div class="workout-set-number">${setIndex}</div>
          <input type="number" id="set-weight-${setIndex}" class="workout-set-input" placeholder="0" value="0" />
          <input type="number" id="set-reps-${setIndex}" class="workout-set-input" placeholder="0" value="0" />
          <input type="checkbox" id="set-done-${setIndex}" class="workout-set-checkbox" />
        </div>
      `;
      setsContainer.insertAdjacentHTML('beforeend', newSetHtml);
    }
    return;
  }
  
  const weight = parseFloat(weightInput.value) || 0;
  const reps = parseInt(repsInput.value) || 0;
  
  if (weight === 0 && reps === 0) {
    notify('Введите вес или повторения');
    return;
  }
  
  try {
    const user = await apiJson('/api/workout/add-set', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
        weight: weight,
        reps: reps,
      }),
    });
    syncUserState(user);
    await loadWorkouts();
    // Очищаем инпуты
    weightInput.value = '0';
    repsInput.value = '0';
    render();
  } catch (error) {
    console.error('[workout] Ошибка добавления подхода:', error);
    notify('Не удалось добавить подход');
  }
};

window.finishWorkout = async function() {
  console.log('[workout] Завершение тренировки');
  const workoutId = appState.currentWorkoutId;
  const identity = getClientIdentity();
  
  try {
    const user = await apiJson('/api/workout/finish', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    syncUserState(user);
    await loadWorkoutHistory();
    appState.screen = 'workout';
    appState.currentWorkoutId = null;
    notify('Тренировка завершена!');
    render();
  } catch (error) {
    console.error('[workout] Ошибка завершения тренировки:', error);
    notify('Не удалось завершить тренировку');
  }
};

window.cancelWorkout = async function() {
  console.log('[workout] Отмена тренировки');
  appState.screen = 'workout';
  appState.currentWorkoutId = null;
  await loadWorkoutHistory();
  render();
};

window.deleteCurrentWorkout = async function() {
  console.log('[workout] Удаление тренировки');
  const workoutId = appState.currentWorkoutId;
  const identity = getClientIdentity();

  try {
    const user = await apiJson(`/api/workout/${workoutId}`, {
      method: 'DELETE',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    syncUserState(user);
    await loadWorkoutHistory();
    appState.screen = 'workout';
    appState.currentWorkoutId = null;
    appState.currentWorkoutDetail = null;
    notify('Тренировка удалена');
    render();
  } catch (error) {
    console.error('[workout] Ошибка удаления тренировки:', error);
    notify('Не удалось удалить тренировку');
  }
};

// === Новые функции для работы с тренировками ===

window.startNewWorkout = async function() {
  console.log('[workout] Начало новой тренировки');
  const identity = getClientIdentity();
  try {
    console.log('[workout] external_id:', identity.externalId);
    const user = await apiJson('/api/workout/create', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        name: 'Новая тренировка',
      }),
    });
    console.log('[workout] Ответ от сервера:', user);
    syncUserState(user);
    await loadWorkoutHistory();
    console.log('[workout] workouts после загрузки:', appState.workouts);

    // Получаем последнюю тренировку
    const latestWorkout = appState.workouts[0];
    if (latestWorkout) {
      console.log('[workout] Устанавливаем currentWorkoutId:', latestWorkout.id);
      appState.currentWorkoutId = latestWorkout.id;
      appState.currentWorkoutDetail = await loadWorkoutDetails(latestWorkout.id);
      console.log('[workout] currentWorkoutDetail:', appState.currentWorkoutDetail);
      appState.screen = 'workoutActive';
      render();
    } else {
      console.error('[workout] Нет тренировок в списке!');
      notify('Не удалось создать тренировку');
    }
  } catch (error) {
    console.error('[workout] Ошибка начала тренировки:', error);
    notify('Не удалось начать тренировку');
  }
};

window.openWorkoutDetail = async function(workoutId) {
  console.log('[workout-detail] Открытие деталей:', workoutId);
  const identity = getClientIdentity();
  try {
    const detail = await apiJson(`/api/workout/${workoutId}?external_id=${identity.externalId}`);
    appState.workoutDetailData = detail;
    appState.workoutDetailModalOpen = true;
    appState.currentWorkoutId = workoutId;
    updateModalsOnly();
  } catch (error) {
    console.error('[workout-detail] Ошибка:', error);
    notify('Не удалось загрузить тренировку');
  }
};

window.closeWorkoutDetail = function() {
  appState.workoutDetailModalOpen = false;
  appState.workoutDetailData = null;
  updateModalsOnly();
};

window.addExerciseToWorkout = async function() {
  console.log('[workout] Добавление упражнения, currentWorkoutId:', appState.currentWorkoutId);
  
  const exerciseName = prompt('Введите название упражнения:');
  if (!exerciseName) return;
  
  if (!appState.currentWorkoutId) {
    console.error('[workout] Нет currentWorkoutId!');
    notify('Ошибка: тренировка не выбрана');
    return;
  }
  
  console.log('[workout] Отправка запроса на добавление упражнения:', exerciseName);
  
  const identity = getClientIdentity();
  try {
    const user = await apiJson(`/api/workout/${appState.currentWorkoutId}/exercise`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: appState.currentWorkoutId,
        name: exerciseName,
      }),
    });
    console.log('[workout] Упражнение добавлено, ответ:', user);
    syncUserState(user);
    appState.currentWorkoutDetail = await loadWorkoutDetails(appState.currentWorkoutId);
    console.log('[workout] Детали тренировки загружены:', appState.currentWorkoutDetail);
    render();
  } catch (error) {
    console.error('[workout] Ошибка добавления упражнения:', error);
    notify('Не удалось добавить упражнение');
  }
};

window.deleteExercise = async function(exerciseId) {
  if (!confirm('Удалить это упражнение?')) return;
  
  const identity = getClientIdentity();
  try {
    await apiJson(`/api/exercise/${exerciseId}`, {
      method: 'DELETE',
      body: JSON.stringify({
        external_id: identity.externalId,
        exercise_id: exerciseId,
      }),
    });
    appState.currentWorkoutDetail = await loadWorkoutDetails(appState.currentWorkoutId);
    render();
  } catch (error) {
    console.error('[workout] Ошибка удаления упражнения:', error);
    notify('Не удалось удалить упражнение');
  }
};

window.addSetToExercise = async function(exerciseId) {
  const identity = getClientIdentity();
  try {
    const user = await apiJson(`/api/exercise/${exerciseId}/set`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        exercise_id: exerciseId,
        weight: 0,
        reps: 0,
      }),
    });
    syncUserState(user);
    
    // Обновляем данные тренировки
    appState.currentWorkoutDetail = await loadWorkoutDetails(appState.currentWorkoutId);
    appState.screen = 'workoutActive';
    appState.lastWorkoutDetailId = appState.currentWorkoutDetail?.id || null;
    
    // Полная перерисовка
    root.innerHTML = `
      <div class="app-shell">
        ${renderScreen()}
      </div>
      ${renderBottomNav()}
      ${renderPremiumModal()}
      ${renderAchievementsModal()}
      ${renderPromoModal()}
      ${renderSmartKitchenModal()}
      ${renderRecipeDetail()}
      ${renderWeighModal()}
      ${renderJournalModal()}
      ${renderMealDetailsModal()}
      ${renderWorkoutModal()}
      ${renderWorkoutExerciseModal()}
      ${renderAiInputModal()}
    `;
    attachEvents();
    appState.eventsAttached = true;
  } catch (error) {
    console.error('[workout] Ошибка добавления подхода:', error);
    notify('Не удалось добавить подход');
  }
};

window.finishWorkout = async function() {
  const workoutId = appState.currentWorkoutId;
  const identity = getClientIdentity();

  try {
    // Ждём завершения всех pending PUT запросов подходов
    if (pendingSetUpdates.size > 0) {
      await Promise.all(pendingSetUpdates.values());
    }

    const user = await apiJson(`/api/workout/${workoutId}/finish`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    syncUserState(user);
    await loadWorkoutHistory();
    appState.screen = 'workout';
    appState.currentWorkoutId = null;
    appState.currentWorkoutDetail = null;
    notify('Тренировка завершена!');
    render();
  } catch (error) {
    console.error('[workout] Ошибка завершения тренировки:', error);
    notify('Не удалось завершить тренировку');
  }
};

window.cancelWorkout = async function() {
  console.log('[workout] Отмена тренировки');
  appState.screen = 'workout';
  appState.currentWorkoutId = null;
  appState.currentWorkoutDetail = null;
  await loadWorkoutHistory();
  render();
};

window.repeatWorkout = async function(workoutId) {
  console.log('[workout] Повторение тренировки:', workoutId);
  const identity = getClientIdentity();
  try {
    const user = await apiJson(`/api/workout/${workoutId}/repeat`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    syncUserState(user);
    await loadWorkoutHistory();
    
    // Открываем новую тренировку
    const latestWorkout = appState.workouts[0];
    if (latestWorkout) {
      appState.currentWorkoutId = latestWorkout.id;
      appState.currentWorkoutDetail = await loadWorkoutDetails(latestWorkout.id);
      appState.screen = 'workoutActive';
      appState.workoutDetailModalOpen = false;
      render();
    }
  } catch (error) {
    console.error('[workout] Ошибка повторения тренировки:', error);
    notify('Не удалось повторить тренировку');
  }
};

window.deleteWorkoutDetail = async function(workoutId) {
  console.log('[deleteWorkoutDetail] Удаление тренировки:', workoutId);

  if (!confirm('Удалить эту тренировку?')) return;

  const identity = getClientIdentity();
  console.log('[deleteWorkoutDetail] Отправка DELETE запроса');
  try {
    const user = await apiJson(`/api/workout/${workoutId}`, {
      method: 'DELETE',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: workoutId,
      }),
    });
    console.log('[deleteWorkoutDetail] Тренировка удалена, ответ:', user);
    syncUserState(user);
    await loadWorkoutHistory();
    appState.workoutDetailModalOpen = false;
    appState.workoutDetailData = null;
    updateModalsOnly();
    // Перерисовываем экран чтобы обновить список
    appState.screen = 'workout';
    render();
    notify('Тренировка удалена');
  } catch (error) {
    console.error('[workout] Ошибка удаления тренировки:', error);
    notify('Не удалось удалить тренировку');
  }
};

// ===== ФУНКЦИИ ДЛЯ ACTIVE WORKOUT =====

// Хранилище pending PUT запросов для подходов
const setUpdateTimers = new Map();
const pendingSetUpdates = new Map(); // Map<setId, Promise>

window.debounceSetUpdate = function(setId) {
  if (setUpdateTimers.has(setId)) {
    clearTimeout(setUpdateTimers.get(setId));
  }
  setUpdateTimers.set(setId, setTimeout(() => {
    window.updateSet(setId);
  }, 500));
};

window.updateSet = async function(setId) {
  const row = document.querySelector(`[data-set-id="${setId}"]`);
  if (!row) return;

  const weightInput = row.querySelector(`[data-set-id="${setId}"][data-field="weight"]`);
  const repsInput = row.querySelector(`[data-set-id="${setId}"][data-field="reps"]`);
  const checkbox = row.querySelector('.workout-set-checkbox-btn');
  const isDone = checkbox?.classList.contains('done');

  const weight = parseFloat(weightInput?.value) || 0;
  const reps = parseFloat(repsInput?.value) || 0;

  const identity = getClientIdentity();
  
  const promise = apiJson(`/api/set/${setId}`, {
    method: 'PUT',
    body: JSON.stringify({
      external_id: identity.externalId,
      set_id: setId,
      weight,
      reps,
      is_done: isDone,
    }),
  }).then(() => {
    pendingSetUpdates.delete(setId);
    // Обновляем total_weight в текущей тренировке
    if (appState.currentWorkoutId) {
      appState.currentWorkoutDetail = loadWorkoutDetails(appState.currentWorkoutId);
    }
  }).catch(error => {
    console.error('[workout] Ошибка обновления подхода:', error);
    pendingSetUpdates.delete(setId);
  });
  
  pendingSetUpdates.set(setId, promise);
};

window.toggleSetDone = async function(setId, element) {
  const row = element.closest('[data-set-id]');
  const weightInput = row?.querySelector(`[data-set-id="${setId}"][data-field="weight"]`);
  const repsInput = row?.querySelector(`[data-set-id="${setId}"][data-field="reps"]`);

  const weight = parseFloat(weightInput?.value) || 0;
  const reps = parseFloat(repsInput?.value) || 0;
  const isDone = element.classList.contains('done');

  const identity = getClientIdentity();
  
  const promise = apiJson(`/api/set/${setId}`, {
    method: 'PUT',
    body: JSON.stringify({
      external_id: identity.externalId,
      set_id: setId,
      weight,
      reps,
      is_done: !isDone,
    }),
  }).then(() => {
    pendingSetUpdates.delete(setId);
    
    if (isDone) {
      element.classList.remove('done');
      element.textContent = '';
    } else {
      element.classList.add('done');
      element.textContent = '✓';
    }

    // Обновляем total_weight в текущей тренировке
    if (appState.currentWorkoutDetail) {
      appState.currentWorkoutDetail = loadWorkoutDetails(appState.currentWorkoutId);
    }
  }).catch(error => {
    console.error('[workout] Ошибка переключения подхода:', error);
    pendingSetUpdates.delete(setId);
  });
  
  pendingSetUpdates.set(setId, promise);
};

window.openAddExerciseModal = async function() {
  console.log('[openAddExerciseModal] currentWorkoutId:', appState.currentWorkoutId);

  // Если нет активной тренировки - создаём новую
  if (!appState.currentWorkoutId) {
    console.log('[openAddExerciseModal] Создаю новую тренировку');
    const identity = getClientIdentity();
    try {
      const user = await apiJson('/api/workout/start', {
        method: 'POST',
        body: JSON.stringify({ external_id: identity.externalId }),
      });
      syncUserState(user);
      await loadWorkouts();
      const latestWorkout = appState.workouts[0];
      if (latestWorkout) {
        appState.currentWorkoutId = latestWorkout.id;
        appState.currentWorkoutDetail = await loadWorkoutDetails(latestWorkout.id);
        appState.screen = 'workoutActive';
        // Полная перерисовка экрана
        root.innerHTML = `
          <div class="app-shell">
            ${renderScreen()}
          </div>
          ${renderBottomNav()}
          ${renderPremiumModal()}
          ${renderAchievementsModal()}
          ${renderPromoModal()}
          ${renderSmartKitchenModal()}
          ${renderRecipeDetail()}
          ${renderWeighModal()}
          ${renderJournalModal()}
          ${renderMealDetailsModal()}
          ${renderWorkoutModal()}
          ${renderWorkoutExerciseModal()}
          ${renderAiInputModal()}
        `;
        attachEvents();
        appState.eventsAttached = true;
      }
    } catch (error) {
      console.error('[openAddExerciseModal] Ошибка создания тренировки:', error);
      notify('Не удалось начать тренировку');
      return;
    }
  }

  // Открываем модалку
  appState.workoutExerciseModalOpen = true;
  updateModalsOnly();
  // Фокус на инпут после открытия
  setTimeout(() => {
    const input = document.getElementById('workout-exercise-name');
    if (input) input.focus();
  }, 100);
};

window.closeAddExerciseModal = function() {
  appState.workoutExerciseModalOpen = false;
  updateModalsOnly();
};

window.handleWorkoutExerciseCancel = function() {
  window.closeAddExerciseModal();
};

window.handleWorkoutExerciseSave = async function() {
  const input = document.getElementById('workout-exercise-name');
  const name = input?.value?.trim();
  if (!name) {
    notify('Введите название упражнения');
    return;
  }

  const identity = getClientIdentity();
  try {
    const result = await apiJson(`/api/workout/${appState.currentWorkoutId}/exercise`, {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        workout_id: appState.currentWorkoutId,
        name,
      }),
    });

    // Закрываем модалку
    appState.workoutExerciseModalOpen = false;

    // Обновляем данные тренировки
    if (appState.currentWorkoutId) {
      appState.currentWorkoutDetail = await loadWorkoutDetails(appState.currentWorkoutId);
      appState.screen = 'workoutActive';
      appState.lastWorkoutDetailId = appState.currentWorkoutDetail?.id || null;

      // Полная перерисовка
      root.innerHTML = `
        <div class="app-shell">
          ${renderScreen()}
        </div>
        ${renderBottomNav()}
        ${renderPremiumModal()}
        ${renderAchievementsModal()}
        ${renderPromoModal()}
        ${renderSmartKitchenModal()}
        ${renderRecipeDetail()}
        ${renderWeighModal()}
        ${renderJournalModal()}
        ${renderMealDetailsModal()}
        ${renderWorkoutModal()}
        ${renderWorkoutExerciseModal()}
        ${renderAiInputModal()}
      `;
      attachEvents();
      appState.eventsAttached = true;
    }
  } catch (error) {
    console.error('[workout] Ошибка добавления упражнения:', error);
    notify('Не удалось добавить упражнение');
  }
};

window.openAiInputModal = function() {
  appState.aiInputModalOpen = true;
  updateModalsOnly();
};

window.closeAiInputModal = function() {
  appState.aiInputModalOpen = false;
  updateModalsOnly();
};

window.handleWorkoutAiSave = async function() {
  const textarea = document.getElementById('workout-ai-description');
  const description = textarea?.value?.trim();
  
  if (!description) {
    notify('Введите описание упражнения');
    return;
  }
  
  // TODO: Здесь будет AI анализ
  notify('AI анализ скоро будет доступен');
  window.closeAiInputModal();
};

window.handleWorkoutAiMode = function() {
  window.openAiInputModal();
};

window.handleWorkoutManualMode = function() {
  window.openAddExerciseModal();
};

// Функции для модалки веса
window.openWeighModal = function() {
  appState.weighModalOpen = true;
  appState.weighModalTab = 'new';
  updateModalsOnly();
  setTimeout(() => {
    const input = document.getElementById('weigh-new-input');
    if (input) input.focus();
  }, 100);
};

window.closeWeighModal = function() {
  appState.weighModalOpen = false;
  updateModalsOnly();
};

window.switchWeighTab = function(tab) {
  console.log('[weigh] switchWeighTab вызвана, tab:', tab);
  appState.weighModalTab = tab;
  updateModalsOnly();
  if (tab === 'history') {
    // Даём DOM время обновиться перед загрузкой истории
    setTimeout(() => {
      console.log('[weigh] Загрузка истории после задержки');
      loadWeightHistory();
    }, 100);
  } else if (tab === 'new') {
    // Фокусируем input после переключения на вкладку ввода
    setTimeout(() => {
      const input = document.getElementById('weigh-new-input');
      if (input) input.focus();
    }, 100);
  }
};

window.saveWeight = async function() {
  const input = document.getElementById('weigh-new-input');
  console.log('[weigh] saveWeight вызвана, input value:', input?.value);
  
  const weight = input?.valueAsNumber || parseFloat(input?.value?.replace(',', '.'));

  console.log('[weigh] parsed weight:', weight);

  if (isNaN(weight) || weight <= 0 || weight > 300) {
    notify('Введите корректный вес (1-300 кг)');
    return;
  }

  const identity = getClientIdentity();
  console.log('[weigh] externalId:', identity.externalId);
  
  try {
    const user = await apiJson('/api/weights', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        weight: weight,
      }),
    });
    console.log('[weigh] ответ сервера:', user);
    
    syncUserState(user);

    // Обновляем вес в карточке статистики
    const weighValueEl = document.querySelector('.weigh-card .action-value');
    if (weighValueEl) {
      weighValueEl.textContent = weight + ' КГ';
    }

    notify('Вес сохранён!');

    // Очищаем поле ввода
    if (input) input.value = '';

    // Переключаемся на вкладку истории и загружаем данные
    appState.weighModalTab = 'history';
    updateModalsOnly();
    setTimeout(() => {
      loadWeightHistory();
    }, 150);

    // Обновляем главный экран
    render();
  } catch (error) {
    console.error('[weigh] Ошибка сохранения:', error);
    notify('Не удалось сохранить вес');
  }
};

// Функции для модалки замеров тела
window.openMeasureModal = function() {
  appState.measureModalOpen = true;
  appState.measureModalTab = 'new';
  updateModalsOnly();
  setTimeout(() => {
    const input = document.getElementById('measure-chest');
    if (input) input.focus();
  }, 100);
};

window.closeMeasureModal = function() {
  appState.measureModalOpen = false;
  updateModalsOnly();
};

window.switchMeasureTab = function(tab) {
  console.log('[measure] switchMeasureTab вызвана, tab:', tab);
  appState.measureModalTab = tab;
  updateModalsOnly();
  if (tab === 'history') {
    setTimeout(() => {
      console.log('[measure] Загрузка истории после задержки');
      loadMeasurementHistory();
    }, 100);
  }
};

window.saveMeasurement = async function() {
  const chest = document.getElementById('measure-chest')?.valueAsNumber || null;
  const waist = document.getElementById('measure-waist')?.valueAsNumber || null;
  const hips = document.getElementById('measure-hips')?.valueAsNumber || null;
  const thigh = document.getElementById('measure-thigh')?.valueAsNumber || null;
  const arm = document.getElementById('measure-arm')?.valueAsNumber || null;

  console.log('[measure] saveMeasurement данные:', { chest, waist, hips, thigh, arm });

  // Проверяем, что хотя бы одно поле заполнено
  if (!chest && !waist && !hips && !thigh && !arm) {
    notify('Введите хотя бы один замер');
    return;
  }

  const identity = getClientIdentity();
  console.log('[measure] saveMeasurement вызвана, externalId:', identity.externalId);

  try {
    const user = await apiJson('/api/measurements', {
      method: 'POST',
      body: JSON.stringify({
        external_id: identity.externalId,
        chest,
        waist,
        hips,
        thigh,
        arm,
      }),
    });
    console.log('[measure] ответ сервера:', user);

    syncUserState(user);
    notify('Замеры сохранены!');

    // Закрываем модалку и обновляем экран
    appState.measureModalOpen = false;
    render();
  } catch (error) {
    console.error('[measure] Ошибка сохранения:', error);
    notify('Не удалось сохранить замеры');
  }
};

window.deleteMeasurement = async function(measurementId) {
  const identity = getClientIdentity();
  console.log('[measure] deleteMeasurement вызвана, measurementId:', measurementId);

  try {
    await apiJson('/api/measurements', {
      method: 'DELETE',
      body: JSON.stringify({
        external_id: identity.externalId,
        measurement_id: measurementId,
      }),
    });
    console.log('[measure] Замер удалён');
    notify('Замер удалён!');

    // Обновляем историю
    loadMeasurementHistory();
  } catch (error) {
    console.error('[measure] Ошибка удаления:', error);
    notify('Не удалось удалить замер');
  }
};

window.updateMeasurement = async function(measurementId, updates) {
  const identity = getClientIdentity();
  console.log('[measure] updateMeasurement вызвана, measurementId:', measurementId, 'updates:', updates);

  try {
    const user = await apiJson('/api/measurements', {
      method: 'PUT',
      body: JSON.stringify({
        external_id: identity.externalId,
        measurement_id: measurementId,
        ...updates,
      }),
    });
    console.log('[measure] Замер обновлён');
    notify('Замер обновлён!');

    syncUserState(user);

    // Обновляем историю
    loadMeasurementHistory();
  } catch (error) {
    console.error('[measure] Ошибка обновления:', error);
    notify('Не удалось обновить замер');
  }
};

async function loadWeightHistory() {
  const identity = getClientIdentity();
  console.log('[weigh] loadWeightHistory вызвана, externalId:', identity.externalId);

  try {
    const url = `/api/weights?external_id=${encodeURIComponent(identity.externalId)}`;
    console.log('[weigh] Запрос к:', url);

    const data = await apiJson(url);
    const history = data.history || [];

    console.log('[weigh] Получена история:', history);

    const listEl = document.getElementById('weigh-history-list');
    console.log('[weigh] weigh-history-list элемент:', listEl ? 'найден' : 'НЕ НАЙДЕН');

    if (!listEl) {
      console.error('[weigh] weigh-history-list не найден в DOM');
      return;
    }

    if (history.length === 0) {
      listEl.innerHTML = '<div class="weigh-history-empty">История пуста</div>';
    } else {
      // История приходит DESC (новые первые), переворачиваем для расчёта разницы
      const sorted = [...history].reverse();

      // Получаем цель пользователя для определения цветов
      const goal = appState.userData?.goal || 'lose';

      let html = '';
      let currentMonth = '';

      for (let i = 0; i < sorted.length; i++) {
        const item = sorted[i];
        const date = new Date(item.recorded_on);
        const monthYear = date.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
        const dayNum = date.toLocaleDateString('ru-RU', { day: 'numeric' });
        const timeStr = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        // Заголовок месяца
        if (monthYear !== currentMonth) {
          currentMonth = monthYear;
          html += `<div class="weigh-history-month">${monthYear.charAt(0).toUpperCase() + monthYear.slice(1)}</div>`;
        }

        // Разница с предыдущей записью
        let diffHtml = '';
        if (i > 0) {
          const prevWeight = sorted[i - 1].weight;
          const diff = item.weight - prevWeight;
          
          // Определяем класс цвета в зависимости от цели
          let diffClass = 'weigh-history-diff-same';
          if (diff !== 0) {
            if (goal === 'lose') {
              // Похудение: набор - красный, потеря - зелёный
              diffClass = diff > 0 ? 'weigh-history-diff-up' : 'weigh-history-diff-down';
            } else if (goal === 'gain') {
              // Набор: набор - зелёный, потеря - красный
              diffClass = diff > 0 ? 'weigh-history-diff-down' : 'weigh-history-diff-up';
            } else {
              // Поддержание: нейтральный цвет
              diffClass = 'weigh-history-diff-same';
            }
          }
          
          if (diff > 0) {
            diffHtml = `<span class="weigh-history-diff ${diffClass}">↑ +${diff.toFixed(1)}</span>`;
          } else if (diff < 0) {
            diffHtml = `<span class="weigh-history-diff ${diffClass}">↓ ${diff.toFixed(1)}</span>`;
          } else {
            diffHtml = `<span class="weigh-history-diff ${diffClass}">= 0</span>`;
          }
        }

        html += `
          <div class="weigh-history-item">
            <div class="weigh-history-left">
              <span class="weigh-history-day">${dayNum}</span>
              <span class="weigh-history-time">${timeStr}</span>
            </div>
            <span class="weigh-history-weight">${item.weight} кг</span>
            ${diffHtml}
          </div>
        `;
      }

      listEl.innerHTML = html;
    }
  } catch (error) {
    console.error('[weigh] Ошибка загрузки истории:', error);
    const listEl = document.getElementById('weigh-history-list');
    if (listEl) {
      listEl.innerHTML = '<div class="weigh-history-empty">Ошибка: ' + error.message + '</div>';
    }
  }
}

async function loadMeasurementHistory() {
  const identity = getClientIdentity();
  console.log('[measure] loadMeasurementHistory вызвана, externalId:', identity.externalId);

  try {
    const url = `/api/measurements?external_id=${encodeURIComponent(identity.externalId)}`;
    console.log('[measure] Запрос к:', url);

    const data = await apiJson(url);
    const measurements = data.measurements || [];

    console.log('[measure] Получена история:', measurements);

    const listEl = document.getElementById('measure-history-list');
    console.log('[measure] measure-history-list элемент:', listEl ? 'найден' : 'НЕ НАЙДЕН');

    if (!listEl) {
      console.error('[measure] measure-history-list не найден в DOM');
      return;
    }

    if (measurements.length === 0) {
      listEl.innerHTML = '<div class="measure-history-empty">История пуста</div>';
    } else {
      let html = '';

      for (const item of measurements) {
        const date = new Date(item.recorded_on);
        const dateStr = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const timeStr = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        html += `
          <div class="measure-history-item">
            <div class="measure-history-header">
              <span class="measure-history-date">${dateStr}</span>
              <div class="measure-history-actions">
                <button class="measure-history-edit" data-edit-measure="${item.id}">✏️</button>
                <button class="measure-history-delete" data-delete-measure="${item.id}">🗑️</button>
              </div>
            </div>
            <div class="measure-history-grid">
              ${item.chest ? `<div class="measure-history-param"><span class="measure-history-label">Грудь</span><span class="measure-history-value">${item.chest} см</span></div>` : ''}
              ${item.waist ? `<div class="measure-history-param"><span class="measure-history-label">Талия</span><span class="measure-history-value">${item.waist} см</span></div>` : ''}
              ${item.hips ? `<div class="measure-history-param"><span class="measure-history-label">Бёдра</span><span class="measure-history-value">${item.hips} см</span></div>` : ''}
              ${item.thigh ? `<div class="measure-history-param"><span class="measure-history-label">Нога</span><span class="measure-history-value">${item.thigh} см</span></div>` : ''}
              ${item.arm ? `<div class="measure-history-param"><span class="measure-history-label">Рука</span><span class="measure-history-value">${item.arm} см</span></div>` : ''}
            </div>
          </div>
        `;
      }

      listEl.innerHTML = html;
    }
  } catch (error) {
    console.error('[measure] Ошибка загрузки истории:', error);
    const listEl = document.getElementById('measure-history-list');
    if (listEl) {
      listEl.innerHTML = '<div class="measure-history-empty">Ошибка: ' + error.message + '</div>';
    }
  }
}

window.handleWorkoutFinish = function() {
  window.finishWorkout();
};

window.handleWorkoutCancel = function() {
  window.cancelWorkout();
};

window.editWorkout = function(workoutId) {
  console.log('[workout-edit] Редактирование тренировки:', workoutId);
  appState.workoutDetailModalOpen = false;
  appState.screen = 'workoutEdit';
  appState.currentWorkoutId = workoutId;
  loadWorkoutDetails(workoutId).then(detail => {
    appState.currentWorkoutDetail = detail;
    render();
  });
};

window.saveWorkoutEdit = async function() {
  console.log('[workout-edit] Сохранение тренировки:', appState.currentWorkoutId);
  const identity = getClientIdentity();
  
  // Получаем новое название из инпута
  const titleInput = document.getElementById('workout-edit-title');
  const newName = titleInput?.value.trim() || 'Тренировка';
  
  try {
    // Сохраняем название тренировки
    await apiJson(`/api/workout/${appState.currentWorkoutId}`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        external_id: identity.externalId,
        name: newName,
      }),
    });
    
    await loadWorkoutHistory();
    appState.screen = 'workout';
    appState.currentWorkoutDetail = null;
    render();
    notify('Тренировка сохранена');
  } catch (error) {
    console.error('[workout-edit] Ошибка сохранения:', error);
    notify('Не удалось сохранить тренировку');
  }
};

window.cancelWorkoutEdit = function() {
  appState.screen = 'workout';
  appState.currentWorkoutDetail = null;
  render();
};

// AI Input Modal Render
function renderAiInputModal() {
  if (!appState.aiInputModalOpen) return '';
  return `
    <div class="modal-backdrop open" data-close-ai-input-modal="1">
      <div class="modal workout-ai-modal" onclick="event.stopPropagation()">
        <h2 class="workout-ai-modal-title">AI Ввод</h2>
        <p class="workout-ai-modal-subtitle">Опишите упражнение для AI анализа</p>
        
        <textarea 
          id="workout-ai-description" 
          class="workout-ai-textarea" 
          placeholder="Например: Жим лежа 60кг на 10 повторений, 3 подхода"
          rows="4"
        ></textarea>
        
        <div class="workout-ai-modal-buttons">
          <button class="workout-ai-modal-cancel" onclick="window.closeAiInputModal()">ОТМЕНА</button>
          <button class="workout-ai-modal-save" onclick="window.handleWorkoutAiSave()">АНАЛИЗИРОВАТЬ</button>
        </div>
      </div>
    </div>
  `;
}
