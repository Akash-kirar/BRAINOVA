import { useEffect, useRef } from 'react';

export interface NavSnapshot {
  __brainovaNav: true;
  authView: string;
  currentTab: 'home' | 'games' | 'coach' | 'stats' | 'profile' | 'challenges';
  activeGameDetails: string | null;
  activeGame: string | null;
  gameSource: string | null;
  challengesSubView: 'hub' | 'focus-plan' | 'all-recommended';
  aiCoachMode: 'suggestions' | 'chat';
  isQuickActionsAllOpen: boolean;
  isAiAnalysisOpen: boolean;
  isPremiumSubscriptionOpen: boolean;
  isPersonalizedPlanOpen: boolean;
  isFeedbackOpen: boolean;
  isAchievementsOpen: boolean;
  isLeaderboardOpen: boolean;
  isTrainingHistoryOpen: boolean;
  isXpRoadmapOpen: boolean;
  isLpiModalOpen: boolean;
  isStarredGamesOpen: boolean;
  isMyInfoOpen: boolean;
  isAddNewGamesOpen: boolean;
  isRewardsHistoryOpen: boolean;
  isAccountOpen: boolean;
  isProfileSettingsOpen: boolean;
  isNotificationsOpen: boolean;
  selectedNotificationId: string | null;
  isLanguageModalOpen: boolean;
  isModeModalOpen: boolean;
  isEditNameOpen: boolean;
  isPhotoOptionsOpen: boolean;
  isAdminPanelOpen: boolean;
  isDeleteAccountPromptOpen: boolean;
  isPlanGeneratorOpen: boolean;
  isCheckoutModalOpen: boolean;
  isPaymentModalOpen: boolean;
  isSubscriptionModalOpen: boolean;
  isProModalOpen: boolean;
  hasCelebration: boolean;
  showLevelUpPopup: boolean;
}

interface HistoryPayload {
  __brainovaNav: true;
  idx: number;
  snap: NavSnapshot;
}

interface UseBrowserBackNavigationOptions {
  enabled: boolean;
  isLoggedIn: boolean;
  isTransitioning: boolean;
  snapshot: NavSnapshot;
  applySnapshot: (snap: NavSnapshot) => void;
}

/**
 * Syncs in-app view, tab, modal, and game state with the browser History API so
 * pressing the mobile browser hardware/gesture Back button returns smoothly to the
 * previous in-app screen instead of exiting or restarting the application.
 */
export function useBrowserBackNavigation({
  enabled,
  isLoggedIn,
  isTransitioning,
  snapshot,
  applySnapshot,
}: UseBrowserBackNavigationOptions) {
  const initializedRef = useRef(false);
  const prevLoggedInRef = useRef(isLoggedIn);
  const stackRef = useRef<NavSnapshot[]>([]);
  const idxRef = useRef(0);
  const lastSyncedKeyRef = useRef('');
  const latestKeyRef = useRef('');
  const isApplyingPopRef = useRef(false);
  const applySnapshotRef = useRef(applySnapshot);

  applySnapshotRef.current = applySnapshot;

  const snapKey = JSON.stringify(snapshot);
  latestKeyRef.current = snapKey;

  // Listen to browser Back / Forward (popstate)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as HistoryPayload | null;
      if (!state || !state.__brainovaNav || !state.snap) {
        return;
      }

      const targetKey = JSON.stringify(state.snap);
      idxRef.current = typeof state.idx === 'number' ? state.idx : 0;
      lastSyncedKeyRef.current = targetKey;

      // Sync our local mirror if needed
      if (stackRef.current[idxRef.current]) {
        stackRef.current[idxRef.current] = state.snap;
      } else {
        stackRef.current = [state.snap];
        idxRef.current = 0;
      }

      // If React state already matches (e.g. triggered by in-app Back syncing history), skip re-applying
      if (targetKey === latestKeyRef.current) {
        return;
      }

      isApplyingPopRef.current = true;
      applySnapshotRef.current(state.snap);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync React state transitions to browser history
  useEffect(() => {
    if (!enabled) return;

    // Initialize base entry once splash/auth loading finishes
    if (!initializedRef.current) {
      initializedRef.current = true;
      prevLoggedInRef.current = isLoggedIn;
      stackRef.current = [snapshot];
      idxRef.current = 0;
      lastSyncedKeyRef.current = snapKey;
      window.history.replaceState({ __brainovaNav: true, idx: 0, snap: snapshot } satisfies HistoryPayload, '');
      return;
    }

    // If this render was triggered by a popstate restore, mark synced without pushing
    if (isApplyingPopRef.current) {
      isApplyingPopRef.current = false;
      lastSyncedKeyRef.current = snapKey;
      return;
    }

    // Wait for short launch transition animations (e.g. GameDetails -> ActiveGame)
    if (isTransitioning) {
      return;
    }

    // Reset history root on login/logout so Back from Home does not return to AuthScreen
    if (prevLoggedInRef.current !== isLoggedIn) {
      prevLoggedInRef.current = isLoggedIn;
      stackRef.current = [snapshot];
      idxRef.current = 0;
      lastSyncedKeyRef.current = snapKey;
      window.history.replaceState({ __brainovaNav: true, idx: 0, snap: snapshot } satisfies HistoryPayload, '');
      return;
    }

    if (snapKey === lastSyncedKeyRef.current) {
      return;
    }

    // Check if an in-app Back/Close action stepped back 1 or 2 levels in our stack
    const currentIdx = idxRef.current;
    for (let delta = 1; delta <= 2; delta++) {
      const targetIdx = currentIdx - delta;
      if (targetIdx >= 0 && stackRef.current[targetIdx]) {
        const candidateKey = JSON.stringify(stackRef.current[targetIdx]);
        if (candidateKey === snapKey) {
          idxRef.current = targetIdx;
          lastSyncedKeyRef.current = snapKey;
          window.history.go(-delta);
          return;
        }
      }
    }

    // Otherwise, push a new history entry for forward navigation
    const nextStack = stackRef.current.slice(0, currentIdx + 1);
    nextStack.push(snapshot);
    const nextIdx = nextStack.length - 1;

    stackRef.current = nextStack;
    idxRef.current = nextIdx;
    lastSyncedKeyRef.current = snapKey;

    window.history.pushState(
      { __brainovaNav: true, idx: nextIdx, snap: snapshot } satisfies HistoryPayload,
      ''
    );
  }, [enabled, isLoggedIn, isTransitioning, snapKey, snapshot]);
}
