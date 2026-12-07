export type PartKey = 'all' | '1' | '2' | '3';
export type PosType = '動詞' | '名詞' | '形容詞' | '副詞' | '熟語';
export type TestType = 'eiwa' | 'fill' | 'idiom-meaning' | 'prep-fill';

export interface VocabItem {
  id: number;
  word: string;
  pos: PosType;
  meaning: string;
  sentence: string;
  translation: string;
  part: 1 | 2 | 3;
}

export interface QuizQuestion extends VocabItem {
  testType: TestType;
  badgeTitle: string;
  targetAnswer: string;
}

export interface HistoryRecord {
  date: string;
  part: string;
  partKey: PartKey;
  score: number;
  total: number;
  percent: number;
  isRetry: boolean;
}

export const POS_OPTIONS: PosType[] = ['動詞', '名詞', '形容詞', '副詞', '熟語'];

export const PREPOSITIONS = new Set<string>([
  'in',
  'on',
  'at',
  'to',
  'for',
  'with',
  'of',
  'about',
  'from',
  'up',
  'off',
  'out',
  'down',
  'over',
  'by',
  'into',
  'after',
  'through',
  'away',
  'back',
  'along',
  'across',
]);

export const vocabDataTarget1900: VocabItem[] = [
  { id: 1, word: 'create', pos: '動詞', meaning: 'を創り出す、引き起こす', sentence: 'Scientists hope to _____ a new energy source.', translation: '科学者たちは新しいエネルギー源を創り出すことを望んでいる。', part: 1 },
  { id: 2, word: 'increase', pos: '動詞', meaning: '増加する、を増やす', sentence: 'The population continues to _____ rapidly.', translation: '人口は急速に増加し続けている。', part: 1 },
  { id: 3, word: 'improve', pos: '動詞', meaning: 'を向上させる、よくなる', sentence: 'He practiced every day to _____ his English skills.', translation: '彼は英語力を向上させるために毎日練習した。', part: 1 },
  { id: 4, word: 'mean', pos: '動詞', meaning: 'を意味する、つもりである', sentence: 'What does this technical term _____?', translation: 'この専門用語はどういう意味ですか？', part: 1 },
  { id: 5, word: 'own', pos: '動詞', meaning: 'を所有している', sentence: 'They _____ a beautiful house near the lake.', translation: '彼らは湖の近くに美しい家を所有している。', part: 1 },
  { id: 6, word: 'include', pos: '動詞', meaning: 'を含む', sentence: 'The tour price does not _____ lunch.', translation: 'ツアーの価格には昼食が含まれていません。', part: 1 },
  { id: 7, word: 'consider', pos: '動詞', meaning: 'をみなす、について考える', sentence: 'We should _____ all options before deciding.', translation: '決定する前にすべての選択肢を考慮すべきだ。', part: 1 },
  { id: 8, word: 'allow', pos: '動詞', meaning: 'を許す、可能にする', sentence: 'Smartphones _____ us to access information easily.', translation: 'スマートフォンは私たちが容易に情報にアクセスすることを可能にする。', part: 1 },
  { id: 9, word: 'suggest', pos: '動詞', meaning: 'を提案する、を暗示する', sentence: 'She _____ed an effective plan for the project.', translation: '彼女はプロジェクトのための効果的な計画を提案した。', part: 1 },
  { id: 10, word: 'produce', pos: '動詞', meaning: 'を生産する、を取り出す', sentence: 'This factory can _____ high-quality goods.', translation: 'この工場は高品質な製品を生産できる。', part: 1 },
  { id: 11, word: 'decide', pos: '動詞', meaning: 'を決める、決定する', sentence: 'They must _____ on their future career paths.', translation: '彼らは自分の将来の進路を決めなければならない。', part: 1 },
  { id: 12, word: 'offer', pos: '動詞', meaning: 'を提供する、申し出る', sentence: 'The hotel _____s excellent services to guests.', translation: 'そのホテルは客に優れたサービスを提供する。', part: 1 },
  { id: 13, word: 'require', pos: '動詞', meaning: 'を要求する、必要とする', sentence: 'This job will _____ specialized technical skills.', translation: 'この仕事には専門的な技術が必要となる。', part: 1 },
  { id: 14, word: 'share', pos: '動詞', meaning: 'を共有する、分担する', sentence: 'Friends should _____ their thoughts and feelings.', translation: '友人は自分の考えや感情を共有すべきだ。', part: 1 },
  { id: 15, word: 'store', pos: '動詞', meaning: 'を保存する、蓄える', sentence: 'Cloud servers can _____ vast amounts of data.', translation: 'クラウドサーバーは膨大な量のデータを保存できる。', part: 1 },
  { id: 16, word: 'tend', pos: '動詞', meaning: '傾向がある、を世話する', sentence: 'Students _____ to feel anxious before exams.', translation: '生徒は試験前に不安を感じる傾向がある。', part: 1 },
  { id: 17, word: 'concern', pos: '動詞', meaning: 'に関係する、心配している', sentence: 'Environmental pollution _____s us all.', translation: '環境汚染は私たち全員に関係している。', part: 1 },
  { id: 18, word: 'describe', pos: '動詞', meaning: 'について述べる、説明する', sentence: 'Please _____ what happened during the incident.', translation: '事件の間に何が起こったのか説明してください。', part: 1 },
  { id: 19, word: 'involve', pos: '動詞', meaning: 'を関与させる、伴う', sentence: 'Starting a business will _____ taking risks.', translation: '起業することはリスクを伴う。', part: 1 },
  { id: 20, word: 'reduce', pos: '動詞', meaning: 'を減らす、縮小する', sentence: 'Solar power helps _____ carbon emissions.', translation: '太陽光発電は二酸化炭素排出量を減らすのに役立つ。', part: 1 },
  { id: 25, word: 'affect', pos: '動詞', meaning: 'に影響を及ぼす', sentence: 'Lack of sleep can negative _____ your health.', translation: '睡眠不足は健康に悪影響を及ぼし得る。', part: 1 },
  { id: 26, word: 'deal with', pos: '熟語', meaning: 'を処理する、扱う', sentence: 'How will you _____ this difficult situation?', translation: 'あなたはこの困難な状況をどのように処理しますか？', part: 1 },
  { id: 27, word: 'avoid', pos: '動詞', meaning: 'を避ける', sentence: 'Drivers should _____ using phones while driving.', translation: 'ドライバーは運転中の携帯電話の使用を避けるべきだ。', part: 1 },
  { id: 29, word: 'realize', pos: '動詞', meaning: 'に気づく、を実現する', sentence: 'I did not _____ the importance of time.', translation: '私は時間の重要性に気づいていなかった。', part: 1 },
  { id: 30, word: 'encourage', pos: '動詞', meaning: 'を励ます、奨励する', sentence: 'Teachers should _____ students to ask questions.', translation: '教師は生徒が質問するよう励ますべきだ。', part: 1 },
  { id: 31, word: 'compare', pos: '動詞', meaning: 'を比較する、たとえる', sentence: 'Do not _____ yourself with other people.', translation: '自分を他の人と比較してはいけない。', part: 1 },
  { id: 33, word: 'exist', pos: '動詞', meaning: '存在する、生きる', sentence: 'Life cannot _____ without fresh water.', translation: '淡水なしでは生命は存在できない。', part: 1 },
  { id: 36, word: 'depend on', pos: '熟語', meaning: 'に頼る、〜次第である', sentence: 'The result will _____ your daily effort.', translation: '結果は毎日の努力にかかっている。', part: 1 },
  { id: 41, word: 'idea', pos: '名詞', meaning: '考え、見解、概念', sentence: 'She proposed an innovative _____ for the app.', translation: '彼女はアプリのための画期的なアイデアを提案した。', part: 1 },
  { id: 45, word: 'research', pos: '名詞', meaning: '研究、調査', sentence: 'Medical _____ is essential for curing diseases.', translation: '病気を治すためには医学的研究が不可欠である。', part: 1 },
  { id: 48, word: 'effect', pos: '名詞', meaning: '影響、効果、結果', sentence: 'The new law will have a positive _____ on the economy.', translation: '新しい法律は経済に好影響をもたらすだろう。', part: 1 },
  { id: 51, word: 'environment', pos: '名詞', meaning: '環境', sentence: 'Protecting the global _____ is our duty.', translation: '地球環境を守ることは私たちの義務だ。', part: 1 },
  { id: 52, word: 'skill', pos: '名詞', meaning: '技能、熟練', sentence: 'Communication is a vital _____ for teamwork.', translation: 'コミュニケーションはチームワークに不可欠な技能だ。', part: 1 },
  { id: 55, word: 'value', pos: '名詞', meaning: '価値、価格、評価', sentence: 'Traditional customs hold deep cultural _____.', translation: '伝統的な習慣は深い文化的な価値を持っている。', part: 1 },
  { id: 58, word: 'knowledge', pos: '名詞', meaning: '知識、認識', sentence: 'Acquiring _____ boosts your confidence.', translation: '知識を身につけることは自信を高める。', part: 1 },
  { id: 61, word: 'benefit', pos: '名詞', meaning: '利益、恩恵', sentence: 'Regular exercise offers immense health _____s.', translation: '定期的な運動は健康に多大な恩恵をもたらす。', part: 1 },
  { id: 74, word: 'evidence', pos: '名詞', meaning: '証拠', sentence: 'There is no clear _____ to support his claim.', translation: '彼の主張を裏付ける明確な証拠はない。', part: 1 },
  { id: 77, word: 'technology', pos: '名詞', meaning: '科学技術、応用技術', sentence: 'Digital _____ transforms modern business.', translation: 'デジタル技術は現代ビジネスを変革する。', part: 1 },
  { id: 78, word: 'culture', pos: '名詞', meaning: '文化、教養', sentence: 'Food plays a central role in Japanese _____.', translation: '食べ物は日本の文化において中心的な役割を果たす。', part: 1 },
  { id: 79, word: 'appropriate', pos: '形容詞', meaning: '適切な、適当な', sentence: 'Choose _____ words when speaking formally.', translation: '改まった場所で話すときは適切な言葉を選びなさい。', part: 1 },
  { id: 80, word: 'likely', pos: '形容詞', meaning: 'ありそうな、〜しそうな', sentence: 'Prices are _____ to increase next month.', translation: '来月価格が上昇する可能性が高い。', part: 1 },
  { id: 84, word: 'common', pos: '形容詞', meaning: '共通の、普通の', sentence: 'Colds are very _____ during winter.', translation: '冬の時期風邪はごく普通のことだ。', part: 1 },
  { id: 92, word: 'various', pos: '形容詞', meaning: 'さまざまな、いくつかの', sentence: 'The museum displays _____ historical artifacts.', translation: '博物館にはさまざまな歴史的工芸品が展示されている。', part: 1 },
  { id: 93, word: 'available', pos: '形容詞', meaning: '手に入る、利用できる', sentence: 'Tickets are _____ online and at the box office.', translation: 'チケットはオンラインと窓口で手に入る。', part: 1 },
  { id: 100, word: 'in spite of', pos: '熟語', meaning: 'にもかかわらず', sentence: 'They played soccer _____ the heavy rain.', translation: '彼らは激しい雨にもかかわらずサッカーをした。', part: 1 },
  { id: 801, word: 'assess', pos: '動詞', meaning: 'を評価する、査定する', sentence: 'Teachers _____ student progress through tests.', translation: '教師はテストを通じて生徒の進歩を評価する。', part: 2 },
  { id: 802, word: 'approve', pos: '動詞', meaning: 'を承認する、賛成する', sentence: 'The manager will _____ the new budget.', translation: 'マネージャーは新しい予算を承認する予定だ。', part: 2 },
  { id: 805, word: 'yield', pos: '動詞', meaning: 'をもたらす、屈する', sentence: 'Good soil will _____ a rich harvest.', translation: '良い土壌は豊かな収穫をもたらす。', part: 2 },
  { id: 806, word: 'exhibit', pos: '動詞', meaning: 'を展示する、示す', sentence: 'The artist will _____ her paintings in Paris.', translation: 'その芸術家はパリで自分の絵画を展示する予定だ。', part: 2 },
  { id: 807, word: 'distribute', pos: '動詞', meaning: 'を分配する、配布する', sentence: 'They will _____ flyers on the street.', translation: '彼らは通りでチラシを配布する予定だ。', part: 2 },
  { id: 815, word: 'relieve', pos: '動詞', meaning: 'を和らげる、安心させる', sentence: 'Music helps _____ daily stress.', translation: '音楽は毎日のストレスを和らげるのに役立つ。', part: 2 },
  { id: 824, word: 'endure', pos: '動詞', meaning: 'に耐える、持ちこたえる', sentence: 'Runners must _____ intense cold weather.', translation: 'ランナーは厳しい寒さに耐えなければならない。', part: 2 },
  { id: 831, word: 'get rid of', pos: '熟語', meaning: 'を取り除く、処分する', sentence: 'We should _____ old rubbish in the garage.', translation: '車庫にある古いゴミを処分すべきだ。', part: 2 },
  { id: 832, word: 'prohibit', pos: '動詞', meaning: 'を禁止する', sentence: 'Laws _____ dumping waste into rivers.', translation: '法律は川への廃棄物の投棄を禁止している。', part: 2 },
  { id: 836, word: 'ruin', pos: '動詞', meaning: 'を台無しにする、破滅させる', sentence: 'Do not let bad news _____ your mood.', translation: '悪い知らせで気分を台無しにされないようにしなさい。', part: 2 },
  { id: 839, word: 'modify', pos: '動詞', meaning: 'を修正する、変更する', sentence: 'They decided to _____ the original plan.', translation: '彼らは元の計画を修正することを決定した。', part: 2 },
  { id: 841, word: 'passion', pos: '名詞', meaning: '情熱', sentence: 'He has a strong _____ for classical music.', translation: '彼はクラシック音楽に強い情熱を持っている。', part: 2 },
  { id: 846, word: 'gravity', pos: '名詞', meaning: '重力、引力', sentence: "An apple falls due to Earth's _____.", translation: 'リンゴは地球の重力によって落ちる。', part: 2 },
  { id: 852, word: 'infection', pos: '名詞', meaning: '感染、感染症', sentence: 'Disinfecting wounds prevents dangerous _____.', translation: '傷口を消毒することは危険な感染を防ぐ。', part: 2 },
  { id: 856, word: 'instinct', pos: '名詞', meaning: '本能、直感', sentence: 'Animals trust their natural _____s to survive.', translation: '動物は生き残るために自然の本能を信じる。', part: 2 },
  { id: 857, word: 'faith', pos: '名詞', meaning: '信頼、信仰', sentence: 'She kept her _____ despite difficulties.', translation: '彼女は困難にもかかわらず信頼を持ち続けた。', part: 2 },
  { id: 862, word: 'architecture', pos: '名詞', meaning: '建築、構造', sentence: 'Ancient Greek _____ is famous worldwide.', translation: '古代ギリシャ建築は世界的に有名だ。', part: 2 },
  { id: 867, word: 'drought', pos: '名詞', meaning: '干ばつ、水不足', sentence: 'The long _____ severely reduced wheat production.', translation: '長引く干ばつが小麦の生産量を著しく減少させた。', part: 2 },
  { id: 874, word: 'for the sake of', pos: '熟語', meaning: 'のために、の目的で', sentence: "Work hard _____ your family's happiness.", translation: '家族の幸せのために懸命に働きなさい。', part: 2 },
  { id: 879, word: 'precious', pos: '形容詞', meaning: '貴重な、高価な', sentence: 'Time spent with family is _____.', translation: '家族と過ごす時間は貴重である。', part: 2 },
  { id: 880, word: 'generous', pos: '形容詞', meaning: '寛大な、気前のよい', sentence: 'She was very _____ with her advice.', translation: '彼女は自分のアドバイスを惜しみなく与えてくれた。', part: 2 },
  { id: 882, word: 'optimistic', pos: '形容詞', meaning: '楽観的な', sentence: 'Try to stay _____ even during tough times.', translation: '辛い時期であっても楽観的であり続けるように努めなさい。', part: 2 },
  { id: 886, word: 'ultimate', pos: '形容詞', meaning: '究極の、最終の', sentence: 'Winning the gold medal was his _____ dream.', translation: '金メダルを獲得することが彼の究極の夢だった。', part: 2 },
  { id: 1501, word: 'bless', pos: '動詞', meaning: 'に恩恵を与える、祝福する', sentence: 'May good fortune _____ your new journey.', translation: 'あなたの新しい旅に幸運の恵みがありますように。', part: 3 },
  { id: 1508, word: 'invade', pos: '動詞', meaning: 'を侵略する、侵害する', sentence: "We must not _____ other people's privacy.", translation: '他人のプライバシーを侵害してはならない。', part: 3 },
  { id: 1520, word: 'stir', pos: '動詞', meaning: 'をかき回す、揺り動かす', sentence: 'Please _____ the sauce continuously.', translation: 'ソースを絶えずかき混ぜてください。', part: 3 },
  { id: 1528, word: 'decay', pos: '動詞', meaning: '腐敗する、衰える', sentence: 'Fallen leaves begin to _____ naturally.', translation: '落葉は自然に腐敗し始める。', part: 3 },
  { id: 1529, word: 'contaminate', pos: '動詞', meaning: 'を汚染する', sentence: 'Chemicals can _____ the river ecosystem.', translation: '化学物質は川の生態系を汚染する可能性がある。', part: 3 },
  { id: 1532, word: 'tolerate', pos: '動詞', meaning: 'を許容する、我慢する', sentence: 'The boss will not _____ bad conduct.', translation: '上司は不適切な行為を許容しないだろう。', part: 3 },
  { id: 1541, word: 'entrepreneur', pos: '名詞', meaning: '起業家、実業家', sentence: 'The ambitious _____ founded a biotechnology startup.', translation: '野心的な起業家がバイオテクノロジーのスタートアップを設立した。', part: 3 },
  { id: 1543, word: 'put up with', pos: '熟語', meaning: 'を我慢する、耐える', sentence: 'I cannot _____ this noisy traffic any longer.', translation: 'このうるさい交通騒音にはもう耐えられない。', part: 3 },
  { id: 1547, word: 'sociology', pos: '名詞', meaning: '社会学', sentence: 'He teaches _____ at a state university.', translation: '彼は州立大学で社会学を教えている。', part: 3 },
  { id: 1554, word: 'frontier', pos: '名詞', meaning: '国境、未開拓分野', sentence: 'AI technology is the new _____ in medicine.', translation: 'AI技術は医学における新たな未開拓分野だ。', part: 3 },
  { id: 1566, word: 'odor', pos: '名詞', meaning: 'におい、気配', sentence: 'The baking bread emitted a sweet _____.', translation: '焼きたてのパンから甘い香りが漂った。', part: 3 },
  { id: 1577, word: 'hygiene', pos: '名詞', meaning: '衛生、健康法', sentence: 'Hospital workers practice strict hand _____.', translation: '病院のスタッフは厳格な手洗い衛生を実践している。', part: 3 },
  { id: 1580, word: 'authentic', pos: '形容詞', meaning: '本物の、信頼できる', sentence: 'This painting is guaranteed to be _____.', translation: 'この絵画は本物であることが保証されている。', part: 3 },
  { id: 1583, word: 'absurd', pos: '形容詞', meaning: 'ばかげた、不合理な', sentence: 'It is _____ to expect results without effort.', translation: '努力なしに成果を期待するのはばかげている。', part: 3 },
  { id: 1589, word: 'swift', pos: '形容詞', meaning: '迅速な、素早い', sentence: 'She gave a _____ response to the email.', translation: '彼女はメールに対して迅速な返信をした。', part: 3 },
  { id: 1600, word: 'affluent', pos: '形容詞', meaning: '裕福な、豊富な', sentence: 'An _____ country enjoys high living standards.', translation: '裕福な国は高い生活水準を享受する。', part: 3 },
  { id: 1601, word: 'collaborate', pos: '動詞', meaning: '共同して働く、協力する', sentence: 'Two companies decided to _____ on research.', translation: '2つの会社が研究で協力することを決定した。', part: 3 },
  { id: 1608, word: 'catch up with', pos: '熟語', meaning: 'に追いつく', sentence: 'She ran fast to _____ her classmates.', translation: '彼女はクラスメイトに追いつくために速く走った。', part: 3 },
  { id: 1672, word: 'altitude', pos: '名詞', meaning: '高度、標高', sentence: 'The plane reached an _____ of 10,000 meters.', translation: '飛行機は高度10,000メートルに達した。', part: 3 },
  { id: 1785, word: 'stubborn', pos: '形容詞', meaning: '頑固な、強情な', sentence: 'The _____ child refused to go to bed.', translation: 'その頑固な子供は寝るのを拒んだ。', part: 3 },
  { id: 1833, word: 'do away with', pos: '熟語', meaning: 'を廃止する、処分する', sentence: 'The school decided to _____ old regulations.', translation: '学校は古い校則を廃止することを決定した。', part: 3 },
  { id: 1852, word: 'basin', pos: '名詞', meaning: '流域、盆地', sentence: 'The river _____ provides water to millions.', translation: 'その川の流域は何百万もの人々に水を提供している。', part: 3 },
  { id: 1890, word: 'humid', pos: '形容詞', meaning: '湿気のある、蒸し暑い', sentence: 'The air was hot and _____ before the thunderstorm.', translation: '雷雨の前は空気が暑く湿気があった。', part: 3 },
];
