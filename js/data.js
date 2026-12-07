window.GameData = (function () {
  const bank = window.QuestionBank;

  if (!bank) {
    console.error("QuestionBank mungon. Kontrollo js/questions.js");
    return {
      avatars: ["😎","😂","🔥","🥳"],
      categories: {
        mix: { label: "Mix", emoji: "🎲", includes: ["family", "friends", "couples"] },
        family: { label: "Family", emoji: "🏡" },
        friends: { label: "Friends", emoji: "😎" },
        couples: { label: "Couples", emoji: "❤️" },
        couples18: { label: "Couples +18", emoji: "🥂" }
      },
      cards: []
    };
  }

  return {
    avatars: bank.avatars || ["😎","😂","🔥","🥳"],
    categories: bank.categories,
    cards: bank.cards || []
  };
})();
