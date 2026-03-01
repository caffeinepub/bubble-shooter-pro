import Text "mo:core/Text";
import List "mo:core/List";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";

actor {
  // Type Definitions
  type LevelConfig = {
    rows : Nat;
    colors : Nat;
    specialBubbleFreq : Nat;
    shotsLimit : Nat;
    targetScores : [Nat];
  };

  type PlayerProgress = {
    currentLevel : Nat;
    totalScore : Nat;
    coins : Nat;
    highScores : [Nat];
    unlockedThemes : [Text];
    dailyRewardStreak : Nat;
    lastClaimedDay : Int;
  };

  type LeaderboardEntry = {
    deviceId : Text;
    score : Nat;
  };

  module LeaderboardEntry {
    public func fromDeviceId(deviceId : Text, score : Nat) : LeaderboardEntry {
      { deviceId; score };
    };

    public func compare(l1 : LeaderboardEntry, l2 : LeaderboardEntry) : Order.Order {
      Nat.compare(l1.score, l2.score);
    };

    public func toText(l : LeaderboardEntry) : Text {
      l.deviceId # ": " # l.score.toText();
    };
  };

  // Persistent Data Structures
  let playerProgress = Map.empty<Text, PlayerProgress>();
  let leaderboard = Map.empty<Text, Nat>();
  let levelConfigs = Map.empty<Nat, LevelConfig>();
  let themes = List.empty<Text>();

  // Initialize default themes and levels
  public shared ({ caller }) func initialize() : async () {
    themes.clear();
    themes.add("Classic");
    themes.add("Jungle");
    themes.add("Space");

    // Example level configs
    levelConfigs.add(1, { rows = 8; colors = 3; specialBubbleFreq = 10; shotsLimit = 30; targetScores = [1000, 2000, 3000] });
    levelConfigs.add(2, { rows = 9; colors = 4; specialBubbleFreq = 8; shotsLimit = 28; targetScores = [1200, 2400, 3600] });
  };

  // Helper function to get current day (rounded to day)
  func getCurrentDay() : Int {
    Time.now() / 86_400_000_000_000;
  };

  // Public Methods
  public shared ({ caller }) func submitScore(deviceId : Text, score : Nat) : async () {
    let currentTop = switch (leaderboard.get(deviceId)) {
      case (null) { 0 };
      case (?s) { s };
    };
    if (score > currentTop) {
      leaderboard.add(deviceId, score);
    };
  };

  public query ({ caller }) func getTopScores(limit : Nat) : async [LeaderboardEntry] {
    let allEntries = leaderboard.entries().toArray();
    let leaderboardEntries = allEntries.map(
      func(entry) {
        LeaderboardEntry.fromDeviceId(entry.0, entry.1);
      }
    );
    leaderboardEntries.reverse().sliceToArray(0, Nat.min(limit, leaderboardEntries.size()));
  };

  public shared ({ caller }) func claimDailyReward(deviceId : Text) : async Nat {
    let progress = switch (playerProgress.get(deviceId)) {
      case (null) {
        let newProgress = {
          currentLevel = 1;
          totalScore = 0;
          coins = 0;
          highScores = [];
          unlockedThemes = ["Classic"];
          dailyRewardStreak = 0;
          lastClaimedDay = 0;
        };
        playerProgress.add(deviceId, newProgress);
        newProgress;
      };
      case (?p) { p };
    };

    let today = getCurrentDay();
    if (progress.lastClaimedDay == today) {
      Runtime.trap("Already claimed daily reward");
    };

    let reward = 100 + progress.dailyRewardStreak * 20;
    let updatedProgress = {
      progress with
      coins = progress.coins + reward;
      dailyRewardStreak = if (progress.lastClaimedDay == today - 1) {
        progress.dailyRewardStreak + 1;
      } else { 1 };
      lastClaimedDay = today;
    };

    playerProgress.add(deviceId, updatedProgress);
    reward;
  };

  public shared ({ caller }) func unlockTheme(deviceId : Text, theme : Text) : async () {
    let progress = switch (playerProgress.get(deviceId)) {
      case (null) { Runtime.trap("Player not found") };
      case (?p) { p };
    };

    if (theme == "Classic" or progress.unlockedThemes.any(func(t) { t == theme })) {
      return;
    };

    let price = 500; // Arbitrary price

    if (progress.coins < price) {
      Runtime.trap("Not enough coins");
    };

    let updatedThemesList = List.fromArray(progress.unlockedThemes);
    updatedThemesList.add(theme);

    let updatedProgress = {
      progress with
      coins = progress.coins - price;
      unlockedThemes = updatedThemesList.toArray();
    };

    playerProgress.add(deviceId, updatedProgress);
  };

  public query ({ caller }) func getLevelConfig(level : Nat) : async ?LevelConfig {
    levelConfigs.get(level);
  };

  public query ({ caller }) func getPlayerProgress(deviceId : Text) : async ?PlayerProgress {
    playerProgress.get(deviceId);
  };
};
