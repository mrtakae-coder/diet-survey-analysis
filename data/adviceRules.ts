import type { DietAdviceItem } from "../types/diet";

export type AdviceRuleId =
  | "snack_frequency"
  | "sweet_drinks"
  | "unknown_sugar"
  | "bedtime_intake"
  | "grazing"
  | "short_interval"
  | "holiday_only"
  | "high_risk"
  | "medium_risk"
  | "keep_balance";

export type AdviceRule = Omit<DietAdviceItem, "id" | "relatedDayIds"> & {
  id: AdviceRuleId;
};

export const adviceRules: Record<AdviceRuleId, AdviceRule> = {
  snack_frequency: {
    id: "snack_frequency",
    title: "間食は回数を決めると整えやすくなります",
    body: "間食の回数が多い日は、歯が酸に触れる時間が長くなりやすい傾向があります。まずは時間を決めて、食事と間食の間に休む時間を作ることから始めましょう。",
    priority: 80,
    category: "frequency",
  },
  sweet_drinks: {
    id: "sweet_drinks",
    title: "甘い飲み物は飲み方を少し変えるだけでも効果的です",
    body: "砂糖を含む飲み物は、少量でも回数が増えると口の中が酸性に傾きやすくなります。飲む時間をまとめる、水やお茶に置き換える、飲んだ後に水を飲むなどが取り入れやすい工夫です。",
    priority: 90,
    category: "sugar",
  },
  unknown_sugar: {
    id: "unknown_sugar",
    title: "砂糖が不明なものは表示を確認してみましょう",
    body: "砂糖の有無が分からない飲食が多い場合は、成分表示や商品名を確認するとリスクを見つけやすくなります。分からないものを責めるのではなく、次に選ぶ時のヒントとして使いましょう。",
    priority: 55,
    category: "sugar",
  },
  bedtime_intake: {
    id: "bedtime_intake",
    title: "寝る前は口の中を休ませる時間にしましょう",
    body: "就寝前の飲食は、唾液が少なくなる時間帯と重なるため、むし歯リスクにつながりやすいポイントです。寝る前は水かお茶にして、歯みがき後の飲食を控える流れを作れると安心です。",
    priority: 95,
    category: "timing",
  },
  grazing: {
    id: "grazing",
    title: "だらだら摂取は時間を区切ることが大切です",
    body: "同じ量でも長い時間をかけて摂ると、歯が低いpHに触れる時間が伸びやすくなります。食べる時間を区切り、終わったら水を飲むなど、切り替えの合図を作るのがおすすめです。",
    priority: 88,
    category: "habit",
  },
  short_interval: {
    id: "short_interval",
    title: "食事と食事の間に回復時間を作りましょう",
    body: "飲食の間隔が短いと、口の中のpHが戻る前に次の飲食が重なりやすくなります。まずは90分以上の間隔を目安に、口の中が休む時間を意識してみましょう。",
    priority: 75,
    category: "timing",
  },
  holiday_only: {
    id: "holiday_only",
    title: "休日のリズムだけ見直すと全体が整いやすくなります",
    body: "平日より休日にリスクが高い傾向があります。休日は時間が自由になりやすいので、間食や飲み物のタイミングを先に決めておくと、無理なく整えやすくなります。",
    priority: 70,
    category: "balance",
  },
  high_risk: {
    id: "high_risk",
    title: "リスクポイントを一つずつ減らしていきましょう",
    body: "今回の記録では、むし歯リスクに関係する習慣がいくつか重なっています。すべてを一度に変える必要はありません。まずは甘い飲み物、寝る前の飲食、だらだら摂取の中から一つ選んで取り組みましょう。",
    priority: 60,
    category: "balance",
  },
  medium_risk: {
    id: "medium_risk",
    title: "今の習慣に少し工夫を足すと予防しやすくなります",
    body: "大きく変えなくても、回数をまとめる、水やお茶を選ぶ、食後に口をすすぐなどの小さな工夫で、歯が酸に触れる時間を短くできます。",
    priority: 45,
    category: "balance",
  },
  keep_balance: {
    id: "keep_balance",
    title: "良いリズムを続けていきましょう",
    body: "今回の記録では、飲食の回数やタイミングは比較的落ち着いています。今のリズムを続けながら、砂糖を含む飲み物や寝る前の飲食が増えないように意識できるとさらに安心です。",
    priority: 35,
    category: "balance",
  },
};
