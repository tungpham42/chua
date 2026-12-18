/**
 * The library's catalogue of well-loved Buddhist books.
 *
 * Everything here is the temple's own short guide to each book: an overview,
 * three key ideas and one small practice, written in our own words. None of it
 * is quoted from the books themselves, so readers are always pointed back to
 * the real text. Add a book by appending an entry to `BOOKS`.
 */
export type Lang = "vi" | "en";
type L<T> = Record<Lang, T>;

/** The four shelves of Dharma books. */
export type BookGroup = "sutra" | "intro" | "practice" | "world";
/** How steep the climb is: gentle, steady or deep. */
export type Level = "starter" | "steady" | "deep";

export interface DharmaBook {
  id: string;
  group: BookGroup;
  level: Level;
  title: L<string>;
  /** Author, translator or the canon the text belongs to. */
  by: L<string>;
  summary: L<string>;
  /** Exactly three key ideas, each one short sentence. */
  teachings: L<readonly [string, string, string]>;
  /** One small thing to try today. */
  practice: L<string>;
}

export const BOOK_GROUPS: readonly BookGroup[] = [
  "sutra",
  "intro",
  "practice",
  "world",
];

export const BOOKS: readonly DharmaBook[] = [
  // ---------- kinh điển / the sutras ----------
  {
    id: "dhammapada",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Pháp Cú", en: "Dhammapada" },
    by: {
      vi: "Tam tạng Pali · Tiểu bộ kinh",
      en: "Pali Canon · Khuddaka Nikaya",
    },
    summary: {
      vi: "423 bài kệ ngắn, chia thành 26 phẩm, nói về tâm, lời nói, việc làm và con đường đến an lạc. Ngắn gọn nên rất dễ mở ra đọc một bài mỗi ngày.",
      en: "423 short verses in 26 chapters on the mind, speech, action and the road to peace. Brief enough to open for one verse a day.",
    },
    teachings: {
      vi: [
        "Tâm dẫn đầu mọi việc: tâm trong sáng thì lời nói và hành động cũng sáng.",
        "Hận thù chỉ chấm dứt bằng lòng không hận thù.",
        "Mỗi người là chủ của con đường mình đi.",
      ],
      en: [
        "The mind leads everything: a clear mind shapes clear words and deeds.",
        "Hatred ends only through freedom from hatred.",
        "Each of us is the one who walks our own path.",
      ],
    },
    practice: {
      vi: "Chọn một bài kệ, chép vào mảnh giấy nhỏ và mang theo trong ngày.",
      en: "Pick one verse, copy it onto a small card and carry it with you today.",
    },
  },
  {
    id: "kim-cang",
    group: "sutra",
    level: "steady",
    title: { vi: "Kinh Kim Cang", en: "Diamond Sutra" },
    by: { vi: "Kinh Bát Nhã · Đại thừa", en: "Prajnaparamita · Mahayana" },
    summary: {
      vi: "Cuộc đối thoại giữa Đức Phật và Tôn giả Tu Bồ Đề về cách phát tâm rộng lớn mà không dính mắc vào bất cứ hình tướng nào, kể cả công đức của chính mình.",
      en: "A dialogue between the Buddha and the elder Subhuti on how to live with a vast heart without clinging to any appearance, even one's own merit.",
    },
    teachings: {
      vi: [
        "Làm việc thiện mà không giữ ý niệm “ta làm, người nhận”.",
        "Mọi hình tướng đều vô thường như bọt nước, giấc mộng.",
        "Tâm tự do là tâm không trụ vào đâu mà vẫn khởi lên lòng thương.",
      ],
      en: [
        "Do good without holding on to “I give, you receive”.",
        "Every appearance is as fleeting as a bubble or a dream.",
        "A free mind rests nowhere and still gives rise to kindness.",
      ],
    },
    practice: {
      vi: "Hôm nay làm một việc tốt nhỏ và không kể cho ai nghe.",
      en: "Do one small kindness today and tell no one about it.",
    },
  },
  {
    id: "tam-kinh",
    group: "sutra",
    level: "starter",
    title: { vi: "Bát Nhã Tâm Kinh", en: "Heart Sutra" },
    by: { vi: "Kinh Bát Nhã · Đại thừa", en: "Prajnaparamita · Mahayana" },
    summary: {
      vi: "Một bản kinh ngắn nổi tiếng thuộc hệ Bát Nhã, trong đó Bồ Tát Quán Tự Tại giảng với Tôn giả Xá Lợi Phất về tánh Không của năm uẩn và kết thúc bằng một câu chân ngôn.",
      en: "A well-known short text in the Prajnaparamita tradition: Avalokiteshvara explains the emptiness of the five aggregates to Shariputra and concludes with a mantra.",
    },
    teachings: {
      vi: [
        "Sắc không khác không, không không khác sắc: mọi sự nương nhau mà có.",
        "Không có gì tồn tại độc lập, vì vậy không có gì cần nắm chặt.",
        "Thấy được điều này thì vượt qua mọi khổ ách.",
      ],
      en: [
        "Form is not other than emptiness: everything exists through everything else.",
        "Nothing stands alone, so there is nothing to grip tightly.",
        "Seeing this frees us from suffering.",
      ],
    },
    practice: {
      vi: "Đọc chậm một lần, rồi ngồi yên ba hơi thở.",
      en: "Read it slowly once, then sit quietly for three breaths.",
    },
  },
  {
    id: "phap-hoa",
    group: "sutra",
    level: "steady",
    title: { vi: "Kinh Pháp Hoa", en: "Lotus Sutra" },
    by: {
      vi: "Diệu Pháp Liên Hoa · Đại thừa",
      en: "Saddharma Pundarika · Mahayana",
    },
    summary: {
      vi: "Một bộ kinh quan trọng của Đại thừa, sử dụng các ẩn dụ như căn nhà lửa, người con lưu lạc và viên ngọc trong áo để trình bày con đường phương tiện thiện xảo và khẳng định khả năng giác ngộ của chúng sinh.",
      en: "An influential Mahayana sutra that uses parables such as the burning house, the lost son and the jewel in the robe to explore skillful means and the possibility of awakening for all beings.",
    },
    teachings: {
      vi: [
        "Có nhiều phương tiện nhưng chỉ một mục đích: giác ngộ.",
        "Không ai bị bỏ lại phía sau.",
        "Đức Phật là sự sống bao la, không chỉ là một con người trong lịch sử.",
      ],
      en: [
        "Many skillful means, one aim: awakening.",
        "No one is left behind.",
        "The Buddha is a boundless life, not only a figure in history.",
      ],
    },
    practice: {
      vi: "Chọn một ẩn dụ và tự hỏi: “Mình đang đứng ở đâu trong câu chuyện này?”",
      en: "Choose one parable and ask yourself where you stand in the story.",
    },
  },
  {
    id: "a-di-da",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh A Di Đà", en: "Amitabha Sutra" },
    by: { vi: "Tịnh độ tông", en: "Pure Land tradition" },
    summary: {
      vi: "Bài kinh trình bày cõi Cực Lạc phương Tây và khuyến khích người tu phát nguyện sinh về đó, đồng thời chuyên niệm danh hiệu Phật A Di Đà. Kinh có vị trí quan trọng trong thực hành Tịnh độ tại nhiều cộng đồng Phật giáo Đông Á, trong đó có Việt Nam.",
      en: "The discourse describes the Western Pure Land and encourages practitioners to aspire to be reborn there while recollecting Amitabha Buddha. It holds an important place in Pure Land practice across East Asian Buddhist communities, including Vietnam.",
    },
    teachings: {
      vi: [
        "Niệm Phật là cách thu gom một tâm tán loạn.",
        "Nguyện sinh về Cực Lạc hướng người tu đến một môi trường thuận duyên cho việc học và hành trì.",
        "Nguyện và hạnh đi cùng nhau.",
      ],
      en: [
        "Reciting the name gathers a scattered mind.",
        "Aspiring to the Pure Land directs practice toward a supportive environment for learning and cultivation.",
        "Aspiration and action walk together.",
      ],
    },
    practice: {
      vi: "Niệm “Nam mô A Di Đà Phật” mười lần theo nhịp thở.",
      en: "Recite “Namo Amitabha Buddha” ten times with your breath.",
    },
  },
  {
    id: "vo-luong-tho",
    group: "sutra",
    level: "steady",
    title: { vi: "Kinh Vô Lượng Thọ", en: "Infinite Life Sutra" },
    by: { vi: "Tịnh độ tông", en: "Pure Land tradition" },
    summary: {
      vi: "Kể về Tỳ kheo Pháp Tạng phát 48 đại nguyện cứu độ chúng sinh và thành Phật A Di Đà, rồi mô tả cõi Cực Lạc tường tận hơn kinh A Di Đà.",
      en: "Tells how the monk Dharmakara made 48 vows to help all beings and became Amitabha, then describes the Pure Land in more detail than the shorter sutra.",
    },
    teachings: {
      vi: [
        "Một lời nguyện lớn có thể đổi cả một đời.",
        "Lòng từ bi không chừa ai ra ngoài.",
        "Cõi an lạc được dựng nên từ hạnh lành.",
      ],
      en: [
        "One great vow can change a whole life.",
        "Compassion leaves no one out.",
        "A peaceful world is built from good conduct.",
      ],
    },
    practice: {
      vi: "Viết ra một lời nguyện nhỏ cho tuần này.",
      en: "Write down one small vow for this week.",
    },
  },
  {
    id: "dia-tang",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Địa Tạng", en: "Ksitigarbha Sutra" },
    by: {
      vi: "Địa Tạng Bồ Tát Bản Nguyện · Đại thừa",
      en: "Original Vows of Ksitigarbha · Mahayana",
    },
    summary: {
      vi: "Kể về lòng hiếu của Bồ Tát Địa Tạng khi còn là một người con gái cứu mẹ, và đại nguyện độ chúng sinh cho đến khi địa ngục trống không. Thường được tụng vào mùa Vu Lan và khi cầu siêu.",
      en: "Tells of Ksitigarbha's filial devotion in an earlier life and the vow to serve beings until the hells are empty. Often chanted in the Vu Lan season and for the departed.",
    },
    teachings: {
      vi: [
        "Hiếu đạo là gốc của đạo lành.",
        "Không có ai quá tối tăm để không được thương.",
        "Phước lành của mình có thể hồi hướng cho người đã khuất.",
      ],
      en: [
        "Gratitude to parents is the root of goodness.",
        "No one is too lost to be loved.",
        "We can dedicate our merit to those who have passed.",
      ],
    },
    practice: {
      vi: "Nhớ một người thân đã mất và thắp một nén hương trong lòng.",
      en: "Remember a loved one who has passed and light a stick of incense in your heart.",
    },
  },
  {
    id: "pho-mon",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Phổ Môn", en: "Universal Gate Chapter" },
    by: { vi: "Phẩm 25, Kinh Pháp Hoa", en: "Chapter 25 of the Lotus Sutra" },
    summary: {
      vi: "Phẩm ca ngợi Bồ Tát Quán Thế Âm, vị lắng nghe tiếng kêu của thế gian và hiện thân dưới nhiều hình tướng để cứu giúp.",
      en: "The chapter praising Avalokiteshvara, who listens to the cries of the world and appears in many forms to help.",
    },
    teachings: {
      vi: [
        "Lòng từ bi bắt đầu bằng sự lắng nghe.",
        "Giúp người đúng cách là hiện ra đúng hình dạng họ cần.",
        "Sự bình an có thể ban cho người khác như một món quà.",
      ],
      en: [
        "Compassion begins with listening.",
        "Helping well means meeting people in the form they need.",
        "Fearlessness can be offered as a gift.",
      ],
    },
    practice: {
      vi: "Hôm nay hãy nghe trọn một người nói, không chen lời.",
      en: "Today, listen to one person all the way through without interrupting.",
    },
  },
  {
    id: "dai-bi",
    group: "sutra",
    level: "starter",
    title: { vi: "Chú Đại Bi", en: "Great Compassion Mantra" },
    by: {
      vi: "Đà-la-ni của Bồ Tát Quán Thế Âm · Đại thừa",
      en: "Dharani of Avalokiteshvara · Mahayana",
    },
    summary: {
      vi: "Bài đà-la-ni dài gắn với Bồ Tát Quán Thế Âm nghìn tay nghìn mắt, được tụng trong nhiều cộng đồng Phật giáo Đại thừa, đặc biệt tại các chùa Việt Nam. Người thực hành thường tụng thành tiếng hoặc thầm đọc, dùng nhịp tụng làm điểm tựa để gom tâm và khơi dậy lòng đại bi.",
      en: "A long dharani associated with the thousand-armed, thousand-eyed Avalokiteshvara, recited in many Mahayana communities and especially in Vietnamese temples. Practitioners chant it aloud or silently, using its rhythm to steady the mind and cultivate great compassion.",
    },
    teachings: {
      vi: [
        "Thiên thủ thiên nhãn là hình ảnh của lòng thương có đủ tay để giúp và đủ mắt để thấy.",
        "Tụng đọc đều đặn là cách gom tâm tán loạn về một nhịp.",
        "Lòng đại bi bắt đầu từ chính mình rồi mới lan ra mọi người.",
      ],
      en: [
        "The thousand hands and eyes picture a kindness with hands enough to help and eyes enough to see.",
        "Steady recitation gathers a scattered mind into one rhythm.",
        "Great compassion begins with ourselves, then spreads to everyone.",
      ],
    },
    practice: {
      vi: "Ngồi yên, đọc chậm một lượt theo hơi thở, rồi gửi một lời chúc bình an đến người mình đang lo lắng.",
      en: "Sit quietly, recite once slowly with your breath, then send a wish for peace to someone you are worried about.",
    },
  },
  {
    id: "lang-nghiem",
    group: "sutra",
    level: "deep",
    title: { vi: "Kinh Lăng Nghiêm", en: "Shurangama Sutra" },
    by: {
      vi: "Đại thừa · Thiền và Mật",
      en: "Mahayana · Chan and esoteric streams",
    },
    summary: {
      vi: "Bắt đầu từ lúc Tôn giả A Nan suýt sa vào cám dỗ, kinh đi sâu vào bản chất của tâm, của thấy nghe hay biết, và những chướng ngại trên đường thiền định.",
      en: "Opening with Ananda nearly falling to temptation, it explores the nature of mind, of seeing and hearing, and the obstacles met in meditation.",
    },
    teachings: {
      vi: [
        "Cái biết là một, dù mắt thấy tai nghe khác nhau.",
        "Tâm xao động che khuất bản tánh sáng suốt.",
        "Thiền định cần trí tuệ đi cùng.",
      ],
      en: [
        "Awareness is one, though the eye and ear differ.",
        "A restless mind hides our clear nature.",
        "Meditation needs wisdom beside it.",
      ],
    },
    practice: {
      vi: "Ngồi yên một phút và chỉ để ý: ai đang nghe những âm thanh này?",
      en: "Sit for a minute and simply notice: who is hearing these sounds?",
    },
  },
  {
    id: "duy-ma-cat",
    group: "sutra",
    level: "deep",
    title: { vi: "Kinh Duy Ma Cật", en: "Vimalakirti Sutra" },
    by: { vi: "Đại thừa", en: "Mahayana" },
    summary: {
      vi: "Vị cư sĩ Duy Ma Cật, tuy bệnh, vẫn thuyết pháp khiến cả các bậc đại Bồ Tát phải kính nể. Kinh cho thấy đời sống tại gia cũng là nơi tu học trọn vẹn.",
      en: "The lay practitioner Vimalakirti, though ill, teaches so well that great bodhisattvas listen with respect. It shows that household life can be a complete path.",
    },
    teachings: {
      vi: [
        "Đạo tràng ở ngay giữa đời thường.",
        "Bất nhị: không tách phiền não ra khỏi giác ngộ.",
        "Im lặng đôi khi là lời dạy sâu nhất.",
      ],
      en: [
        "The practice hall is everyday life.",
        "Non-duality: do not split troubles from awakening.",
        "Sometimes silence is the deepest teaching.",
      ],
    },
    practice: {
      vi: "Biến một việc nhà hôm nay thành một giây phút tỉnh thức.",
      en: "Turn one household chore today into a moment of mindfulness.",
    },
  },

  // ---------- nhập môn / starting out ----------
  {
    id: "phat-hoc-pho-thong",
    group: "intro",
    level: "starter",
    title: { vi: "Phật Học Phổ Thông", en: "Phật Học Phổ Thông" },
    by: { vi: "Hòa thượng Thích Thiện Hoa", en: "Ven. Thích Thiện Hoa" },
    summary: {
      vi: "Giáo trình nhiều khóa trình bày giáo lý căn bản bằng ngôn ngữ giản dị, rất hợp để tự học từng bài một.",
      en: "A multi-part course laying out the basic teachings in plain Vietnamese, well suited to self-study one lesson at a time.",
    },
    teachings: {
      vi: [
        "Học Phật là học cách sống tỉnh táo.",
        "Nhân quả là nền của đạo đức.",
        "Hiểu trước, tin sau, rồi hành.",
      ],
      en: [
        "Studying the Dharma is learning to live clearly.",
        "Cause and effect is the ground of ethics.",
        "Understand first, trust next, then practice.",
      ],
    },
    practice: {
      vi: "Đọc một bài ngắn và ghi lại một điều mình hiểu.",
      en: "Read one short lesson and note one thing you understood.",
    },
  },
  {
    id: "duong-xua-may-trang",
    group: "intro",
    level: "starter",
    title: { vi: "Đường Xưa Mây Trắng", en: "Old Path White Clouds" },
    by: { vi: "Thích Nhất Hạnh", en: "Thich Nhat Hanh" },
    summary: {
      vi: "Cuộc đời Đức Phật được kể lại như một cuốn tiểu thuyết, qua đôi mắt của người chăn trâu Svasti, dệt từ nhiều bản kinh cổ.",
      en: "The Buddha's life retold like a novel through the eyes of the buffalo boy Svasti, woven from many early texts.",
    },
    teachings: {
      vi: [
        "Đức Phật là một con người có thật, đi bộ, ăn cơm, mệt và vui.",
        "Giáo pháp lớn lên từ những chuyện rất đời thường.",
        "Tăng thân là nơi nuôi dưỡng người tu.",
      ],
      en: [
        "The Buddha was a real person who walked, ate, tired and laughed.",
        "The teaching grew out of very ordinary events.",
        "Community feeds those who practice.",
      ],
    },
    practice: {
      vi: "Đọc một chương trong lúc uống trà, không vội.",
      en: "Read one chapter over a cup of tea, without hurrying.",
    },
  },
  {
    id: "phep-la-tinh-thuc",
    group: "intro",
    level: "starter",
    title: { vi: "Phép Lạ Của Sự Tỉnh Thức", en: "The Miracle of Mindfulness" },
    by: { vi: "Thích Nhất Hạnh", en: "Thich Nhat Hanh" },
    summary: {
      vi: "Những lá thư nhỏ hướng dẫn cách đưa chánh niệm vào việc rửa chén, uống trà, đi bộ và thở, ngay giữa bận rộn hằng ngày.",
      en: "Small letters showing how to bring mindfulness to washing dishes, drinking tea, walking and breathing, right in the middle of a busy day.",
    },
    teachings: {
      vi: [
        "Phép lạ là sống trọn vẹn trong giây phút này.",
        "Việc nhỏ làm bằng tâm tỉnh thức là thiền.",
        "Hơi thở là chiếc cầu trở về với mình.",
      ],
      en: [
        "The miracle is being fully in this moment.",
        "Small tasks done mindfully are meditation.",
        "The breath is a bridge back to yourself.",
      ],
    },
    practice: {
      vi: "Rửa một cái chén thật chậm, chỉ để ý nước và tay.",
      en: "Wash one bowl very slowly, noticing only the water and your hands.",
    },
  },
  {
    id: "duc-phat-va-phat-phap",
    group: "intro",
    level: "steady",
    title: { vi: "Đức Phật và Phật Pháp", en: "The Buddha and His Teachings" },
    by: { vi: "Narada Maha Thera", en: "Narada Maha Thera" },
    summary: {
      vi: "Một cuốn tổng quan đầy đủ: cuộc đời Đức Phật, rồi giáo lý như Tứ Diệu Đế, Bát Chánh Đạo, nghiệp và tái sinh, trình bày theo truyền thống Theravada.",
      en: "A thorough overview: the Buddha's life, then the teachings, including the Four Noble Truths, the Eightfold Path, karma and rebirth, from the Theravada view.",
    },
    teachings: {
      vi: [
        "Khổ có nguyên nhân và có thể chấm dứt.",
        "Bát Chánh Đạo là con đường thực hành cụ thể.",
        "Nghiệp là hành động có chủ ý, không phải số phận.",
      ],
      en: [
        "Suffering has a cause and can end.",
        "The Eightfold Path is a concrete way to practice.",
        "Karma is intentional action, not fate.",
      ],
    },
    practice: {
      vi: "Chọn một chánh trong Bát Chánh Đạo và để ý nó trong ngày.",
      en: "Pick one factor of the Eightfold Path and watch for it today.",
    },
  },
  {
    id: "duc-phat-da-day-gi",
    group: "intro",
    level: "starter",
    title: { vi: "Đức Phật Đã Dạy Gì", en: "What the Buddha Taught" },
    by: { vi: "Walpola Rahula", en: "Walpola Rahula" },
    summary: {
      vi: "Một trong những cuốn nhập môn được đọc nhiều nhất thế giới. Ngắn, rõ, bám sát kinh điển, và có phần phụ lục chọn lọc từ kinh Pháp Cú.",
      en: "One of the most widely read introductions anywhere. Short, clear and close to the early texts, with a selection of Dhammapada verses at the end.",
    },
    teachings: {
      vi: [
        "Tứ Diệu Đế là cốt lõi của giáo pháp.",
        "Vô ngã: không có một cái “tôi” cố định.",
        "Thiền là rèn luyện tâm, không phải trốn đời.",
      ],
      en: [
        "The Four Noble Truths are the heart of the teaching.",
        "Non-self: there is no fixed “I”.",
        "Meditation trains the mind; it is not an escape.",
      ],
    },
    practice: {
      vi: "Viết lại Tứ Diệu Đế bằng lời của chính mình.",
      en: "Write the Four Noble Truths in your own words.",
    },
  },

  // ---------- thiền và thực hành / practice ----------
  {
    id: "an-lac-tung-buoc-chan",
    group: "practice",
    level: "starter",
    title: { vi: "An Lạc Từng Bước Chân", en: "Peace Is Every Step" },
    by: { vi: "Thích Nhất Hạnh", en: "Thich Nhat Hanh" },
    summary: {
      vi: "Những bài viết ngắn về thở, đi và mỉm cười có ý thức, kèm các bài thực tập nhỏ có thể làm ở nhà, ở chỗ làm hoặc trên đường.",
      en: "Short pieces on conscious breathing, walking and smiling, with small exercises for home, work or the road.",
    },
    teachings: {
      vi: [
        "Bình an không ở cuối đường, nó nằm trong bước chân.",
        "Một nụ cười nhẹ làm dịu cả thân lẫn tâm.",
        "Tiếng chuông là lời nhắc trở về.",
      ],
      en: [
        "Peace is not at the end of the road; it is in the step.",
        "A gentle smile eases body and mind.",
        "A bell is a reminder to come home.",
      ],
    },
    practice: {
      vi: "Đi bộ năm phút, mỗi bước một hơi thở.",
      en: "Walk for five minutes, one breath for each step.",
    },
  },
  {
    id: "gian",
    group: "practice",
    level: "steady",
    title: { vi: "Giận", en: "Anger" },
    by: { vi: "Thích Nhất Hạnh", en: "Thich Nhat Hanh" },
    summary: {
      vi: "Cách ôm lấy cơn giận như một em bé đang khóc, thay vì đè nén hay bộc phát, và biến nó thành chất liệu cho hiểu biết và thương yêu.",
      en: "How to hold anger like a crying child, neither suppressing nor exploding, and turn it into material for understanding and love.",
    },
    teachings: {
      vi: [
        "Giận là một năng lượng cần được chăm sóc, không phải kẻ thù.",
        "Thở và đi chậm giúp ta không nói lời khó rút lại.",
        "Hiểu nỗi khổ của người kia làm cơn giận tan dần.",
      ],
      en: [
        "Anger is an energy to tend, not an enemy.",
        "Breathing and slow walking keep us from words we can't take back.",
        "Understanding the other's suffering melts anger.",
      ],
    },
    practice: {
      vi: "Lần tới khi nóng lên, dừng lại và thở ba hơi trước khi trả lời.",
      en: "Next time you heat up, stop and take three breaths before answering.",
    },
  },
  {
    id: "thien-can-ban",
    group: "practice",
    level: "starter",
    title: { vi: "Thiền Căn Bản", en: "Thiền Căn Bản" },
    by: { vi: "Hòa thượng Thích Thanh Từ", en: "Ven. Thích Thanh Từ" },
    summary: {
      vi: "Hướng dẫn nền tảng cho người mới ngồi thiền: cách ngồi, cách thở và cách đối diện với vọng tưởng.",
      en: "A grounding for new sitters: how to sit, how to breathe and how to meet wandering thoughts.",
    },
    teachings: {
      vi: [
        "Thân ngay thẳng, hơi thở đều, tâm sẽ lắng dần.",
        "Vọng tưởng đến thì biết, không theo, không đuổi.",
        "Đều đặn mỗi ngày quan trọng hơn ngồi lâu một lần.",
      ],
      en: [
        "Upright body, even breath, and the mind settles.",
        "When thoughts come, know them; do not follow or chase.",
        "Daily steadiness matters more than one long sit.",
      ],
    },
    practice: {
      vi: "Ngồi mười phút, đếm hơi thở từ một đến mười rồi bắt đầu lại.",
      en: "Sit for ten minutes counting breaths from one to ten, then begin again.",
    },
  },
  {
    id: "thien-su-viet-nam",
    group: "practice",
    level: "steady",
    title: { vi: "Thiền Sư Việt Nam", en: "Thiền Sư Việt Nam" },
    by: { vi: "Hòa thượng Thích Thanh Từ", en: "Ven. Thích Thanh Từ" },
    summary: {
      vi: "Tiểu sử và lời dạy của các vị thiền sư Việt Nam qua nhiều thời đại, cho thấy Thiền đã bén rễ trên đất nước mình như thế nào.",
      en: "Lives and sayings of Vietnamese Zen masters through the centuries, showing how Zen took root in this land.",
    },
    teachings: {
      vi: [
        "Thiền có gương mặt và hơi thở rất Việt Nam.",
        "Các thiền sư sống giữa đời, gắn với dân và nước.",
        "Mỗi vị để lại một cách nhìn riêng.",
      ],
      en: [
        "Zen here has a distinctly Vietnamese face.",
        "The masters lived among the people and the country.",
        "Each left a way of seeing of their own.",
      ],
    },
    practice: {
      vi: "Đọc về một vị thiền sư và ghi lại một câu bạn thích.",
      en: "Read about one master and note a line you like.",
    },
  },
  {
    id: "zen-mind",
    group: "practice",
    level: "steady",
    title: { vi: "Zen Mind, Beginner's Mind", en: "Zen Mind, Beginner's Mind" },
    by: { vi: "Shunryu Suzuki", en: "Shunryu Suzuki" },
    summary: {
      vi: "Các buổi nói chuyện của một thiền sư Nhật tại California, về tư thế ngồi, hơi thở và tâm của người mới bắt đầu.",
      en: "Talks by a Japanese Zen teacher in California on posture, breath and the mind of a beginner.",
    },
    teachings: {
      vi: [
        "Tâm người mới còn nhiều khả năng, tâm người rành rẽ thì ít.",
        "Ngồi thiền không để đạt được gì, chỉ để ngồi.",
        "Hơi thở là cánh cửa quay hai chiều.",
      ],
      en: [
        "A beginner's mind holds many possibilities; an expert's few.",
        "We sit not to gain something but simply to sit.",
        "The breath is a swinging door.",
      ],
    },
    practice: {
      vi: "Làm một việc quen thuộc như thể lần đầu tiên.",
      en: "Do one familiar thing today as if for the first time.",
    },
  },
  {
    id: "still-forest-pool",
    group: "practice",
    level: "steady",
    title: { vi: "A Still Forest Pool", en: "A Still Forest Pool" },
    by: {
      vi: "Ajahn Chah (Jack Kornfield & Paul Breiter biên soạn)",
      en: "Ajahn Chah (compiled by Jack Kornfield & Paul Breiter)",
    },
    summary: {
      vi: "Những lời dạy ngắn của một thiền sư trong truyền thống rừng Thái Lan, bằng ví dụ giản dị và thường rất hài hước.",
      en: "Short teachings of a Thai Forest tradition master, given in plain images and often with humor.",
    },
    teachings: {
      vi: [
        "Để tâm yên như mặt nước trong rừng, mọi thứ tự hiện rõ.",
        "Buông bỏ là con đường, không phải thất bại.",
        "Tu tập ngay trong sinh hoạt thường ngày.",
      ],
      en: [
        "Let the mind be still as a forest pool and everything shows itself.",
        "Letting go is the path, not a loss.",
        "Practice right inside daily life.",
      ],
    },
    practice: {
      vi: "Ngồi yên, chỉ ngắm suy nghĩ đi qua như lá trôi trên nước.",
      en: "Sit and watch thoughts pass like leaves on water.",
    },
  },

  // ---------- thế giới / the wider world ----------
  {
    id: "nghe-thuat-hanh-phuc",
    group: "world",
    level: "starter",
    title: { vi: "Nghệ Thuật Hạnh Phúc", en: "The Art of Happiness" },
    by: {
      vi: "Đạt Lai Lạt Ma & Howard Cutler",
      en: "Dalai Lama & Howard Cutler",
    },
    summary: {
      vi: "Cuộc trò chuyện giữa Đức Đạt Lai Lạt Ma và một bác sĩ tâm thần phương Tây về việc rèn luyện tâm để có hạnh phúc bền lâu.",
      en: "A conversation between the Dalai Lama and a Western psychiatrist about training the mind for lasting happiness.",
    },
    teachings: {
      vi: [
        "Hạnh phúc có thể được rèn luyện như một kỹ năng.",
        "Lòng từ bi nuôi dưỡng cả người cho lẫn người nhận.",
        "Điều kiện bên ngoài ít quyết định bằng cách ta nhìn.",
      ],
      en: [
        "Happiness can be trained like a skill.",
        "Compassion feeds giver and receiver alike.",
        "Outer conditions matter less than how we see.",
      ],
    },
    practice: {
      vi: "Gửi một lời chúc tử tế đến một người bạn thấy khó chịu.",
      en: "Send a kind wish to someone you find difficult.",
    },
  },
  {
    id: "tang-thu-song-chet",
    group: "world",
    level: "deep",
    title: {
      vi: "Tạng Thư Sống Chết",
      en: "The Tibetan Book of Living and Dying",
    },
    by: { vi: "Sogyal Rinpoche", en: "Sogyal Rinpoche" },
    summary: {
      vi: "Giới thiệu truyền thống Phật giáo Tây Tạng về vô thường, cái chết, trạng thái trung ấm và cách sống để chuẩn bị cho một cái chết bình thản.",
      en: "An introduction to the Tibetan view of impermanence, death, the in-between state and living in a way that prepares for a peaceful death.",
    },
    teachings: {
      vi: [
        "Nhớ về cái chết làm đời sống thêm trân quý.",
        "Thiền giúp ta làm quen với sự thay đổi.",
        "Người sắp đi cần sự có mặt dịu dàng của người ở lại.",
      ],
      en: [
        "Remembering death makes life more precious.",
        "Meditation helps us grow familiar with change.",
        "Those who are dying need the gentle presence of those who stay.",
      ],
    },
    practice: {
      vi: "Nghĩ về một điều bạn trân trọng và nói lời cảm ơn với ai đó hôm nay.",
      en: "Think of one thing you treasure and thank someone today.",
    },
  },
  // ---------- additional early Buddhist discourses and Mahayana sutras ----------
  // Reference checks for this section:
  // - DhammaTalks: https://www.dhammatalks.org/suttas/MN/MN10.html,
  //   https://www.dhammatalks.org/suttas/MN/MN118.html,
  //   https://www.dhammatalks.org/suttas/SN/SN56_11.html,
  //   https://www.dhammatalks.org/suttas/SN/SN22_59.html,
  //   https://www.dhammatalks.org/suttas/DN/DN16.html,
  //   https://www.dhammatalks.org/suttas/KN/StNp/StNp1_8.html,
  //   https://www.dhammatalks.org/suttas/KN/StNp/StNp2_4.html,
  //   https://www.dhammatalks.org/suttas/AN/AN3_66.html.
  // - Access to Insight: https://www.accesstoinsight.org/tipitaka/dn/dn.31.0.ksw0.html (DN 31).
  // - BDK America: https://www.bdkamerica.org/product/apocryphal-scriptures/ (Ullambana Sutra).
  // - DRBU: https://www.drbu.edu/academics/graduate/classes/buddhist-classics/ (Avataṃsaka Sutra).
  {
    id: "kinh-chuyen-phap-luan",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Chuyển Pháp Luân", en: "Dhammacakkappavattana Sutta" },
    by: {
      vi: "Tương Ưng Bộ · SN 56.11 · Pali Canon",
      en: "Saṃyutta Nikāya · SN 56.11 · Pali Canon",
    },
    summary: {
      vi: "Bài pháp đầu tiên của Đức Phật sau khi giác ngộ theo truyền thống Pāli, thuyết tại vườn Nai ở Isipatana cho năm vị đồng tu. Kinh trình bày con đường Trung đạo, tránh hai cực đoan hưởng thụ dục lạc và ép xác, rồi giới thiệu Tứ Diệu Đế cùng Bát Chánh Đạo.",
      en: "Traditionally regarded as the Buddha's first discourse after awakening, it is addressed to the five former companions at the Deer Park in Isipatana. It presents the Middle Way between sensual indulgence and self-mortification, then sets out the Four Noble Truths and the Noble Eightfold Path.",
    },
    teachings: {
      vi: [
        "Trung đạo tránh cả buông thả dục lạc lẫn hành hạ thân thể.",
        "Khổ, nguyên nhân của khổ, sự chấm dứt khổ và con đường chấm dứt khổ cần được hiểu và thực hành.",
        "Bát Chánh Đạo kết hợp hiểu biết, giới hạnh và rèn luyện tâm.",
      ],
      en: [
        "The Middle Way avoids both sensual indulgence and self-mortification.",
        "Suffering, its origin, its cessation and the path to its cessation call for distinct forms of understanding and practice.",
        "The Noble Eightfold Path brings together wisdom, ethical conduct and mental cultivation.",
      ],
    },
    practice: {
      vi: "Viết Tứ Diệu Đế thành bốn dòng bằng lời của mình, rồi chọn một hành động nhỏ phù hợp với Chánh Đạo để thực hiện hôm nay.",
      en: "Write the Four Noble Truths in your own words, then choose one small action aligned with the Eightfold Path to practice today.",
    },
  },
  {
    id: "kinh-niem-xu",
    group: "sutra",
    level: "steady",
    title: { vi: "Kinh Niệm Xứ", en: "Satipaṭṭhāna Sutta" },
    by: {
      vi: "Trung Bộ · MN 10; bản song hành trong Trường Bộ · DN 22",
      en: "Majjhima Nikāya · MN 10; a parallel version appears in Dīgha Nikāya · DN 22",
    },
    summary: {
      vi: "Bài kinh hướng dẫn bốn lĩnh vực thiết lập niệm: thân, thọ, tâm và các pháp. Người thực tập quan sát sự sinh khởi và biến mất của hiện tượng, nhận biết chướng ngại cũng như các yếu tố giác ngộ, với sự tinh cần, tỉnh giác và không bám chấp.",
      en: "This discourse sets out four foundations for establishing mindfulness: body, feelings, mind and mental phenomena. Practitioners observe their arising and passing, recognize hindrances and awakening factors, and cultivate diligence, clear comprehension and non-clinging.",
    },
    teachings: {
      vi: [
        "Thân, cảm thọ, trạng thái tâm và các pháp đều có thể trở thành đối tượng quán sát có hệ thống.",
        "Nhận biết một trạng thái đang có mặt khác với việc đồng nhất mình với trạng thái ấy.",
        "Chánh niệm đi cùng tinh cần và tỉnh giác, không chỉ là quan sát thụ động.",
      ],
      en: [
        "The body, feelings, states of mind and mental phenomena can each become systematic fields of contemplation.",
        "Knowing a state is present is different from identifying oneself with that state.",
        "Mindfulness works together with diligence and clear comprehension; it is not merely passive observation.",
      ],
    },
    practice: {
      vi: "Trong năm phút, lần lượt ghi nhận thân, cảm thọ, trạng thái tâm và một hiện tượng đang nổi bật, không cần vội thay đổi chúng.",
      en: "For five minutes, notice the body, a feeling, the current state of mind and one prominent mental phenomenon without rushing to change them.",
    },
  },
  {
    id: "kinh-quan-niem-hoi-tho",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Quán Niệm Hơi Thở", en: "Ānāpānasati Sutta" },
    by: {
      vi: "Trung Bộ · MN 118 · Pali Canon",
      en: "Majjhima Nikāya · MN 118 · Pali Canon",
    },
    summary: {
      vi: "Đức Phật trình bày cách tu tập chánh niệm trên hơi thở qua mười sáu bước, được sắp thành bốn nhóm liên hệ với thân, thọ, tâm và các pháp. Bài kinh cũng giải thích cách pháp quán hơi thở hỗ trợ bốn niệm xứ và nuôi dưỡng bảy giác chi.",
      en: "The Buddha explains mindfulness of breathing through sixteen steps arranged in four tetrads related to body, feelings, mind and mental qualities. The discourse also shows how this practice supports the four foundations of mindfulness and develops the seven factors of awakening.",
    },
    teachings: {
      vi: [
        "Hơi thở dài hay ngắn được nhận biết đúng như nó đang diễn ra.",
        "Sự chú tâm có thể được mở rộng từ hơi thở đến toàn thân và các trạng thái tâm.",
        "Quán hơi thở sâu dần hướng đến vô thường, ly tham, đoạn diệt và buông bỏ.",
      ],
      en: [
        "Long and short breaths are known as they actually occur.",
        "Attention can expand from the breath to the whole body and to mental processes.",
        "The practice develops toward contemplation of impermanence, dispassion, cessation and relinquishment.",
      ],
    },
    practice: {
      vi: "Ngồi thoải mái trong ba phút, nhận biết hơi thở vào và ra mà không cố kéo dài, điều khiển hay nín thở.",
      en: "Sit comfortably for three minutes and know each in-breath and out-breath without lengthening, controlling or holding the breath.",
    },
  },
  {
    id: "kinh-tu-bi",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Từ Bi", en: "Karaṇīya Mettā Sutta" },
    by: {
      vi: "Kinh Tập · Snp 1.8; Tiểu Tụng · Khp 9",
      en: "Sutta Nipāta · Snp 1.8; Khuddakapāṭha · Khp 9",
    },
    summary: {
      vi: "Bài kệ hướng dẫn nuôi dưỡng tâm từ vô lượng đối với tất cả chúng sinh, không phân biệt gần xa, mạnh yếu hay quen lạ. Bài kinh cũng nêu những phẩm chất nâng đỡ việc thực tập như sống ngay thẳng, khiêm nhường, tri túc, dễ chỉ dạy và không gây hại.",
      en: "This verse teaches the cultivation of boundless goodwill toward all beings, without distinction between near and far, strong and weak, familiar and unfamiliar. It also describes supporting qualities such as honesty, humility, contentment, teachability and harmlessness.",
    },
    teachings: {
      vi: [
        "Tâm từ được mở rộng đến mọi chúng sinh, không chỉ người mình yêu quý.",
        "Lòng thiện lành cần đi cùng cách sống chân thật, khiêm nhường và không gây hại.",
        "Từ tâm có thể được nuôi dưỡng trong mọi tư thế và sinh hoạt.",
      ],
      en: [
        "Goodwill is extended to all beings, not only to those we already love.",
        "Kindness is supported by honesty, humility and harmless conduct.",
        "Goodwill can be cultivated while standing, walking, sitting or lying down.",
      ],
    },
    practice: {
      vi: "Thầm gửi lời chúc: “Mong tôi được an lành; mong người khác được an lành” đến bản thân, người thân, người xa lạ và người đang có mâu thuẫn với mình.",
      en: "Silently wish, “May I be well; may others be well,” extending the wish to yourself, loved ones, strangers and someone with whom you have conflict.",
    },
  },
  {
    id: "kinh-phuoc-duc",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Phước Đức", en: "Maṅgala Sutta" },
    by: {
      vi: "Kinh Tập · Snp 2.4; Tiểu Tụng · Khp 5",
      en: "Sutta Nipāta · Snp 2.4; Khuddakapāṭha · Khp 5",
    },
    summary: {
      vi: "Một vị trời hỏi Đức Phật về những điều đem lại phước lành cao quý. Câu trả lời không đặt trọng tâm vào điềm may hay nghi lễ cầu xin, mà trình bày một lộ trình sống gồm thân cận người hiền, học hỏi, chăm sóc gia đình, nghề nghiệp chân chính, bố thí, nhẫn nhục và phát triển trí tuệ.",
      en: "A celestial being asks the Buddha about the highest blessings. The answer does not center on lucky omens or petitions, but on a way of life that includes wise companionship, learning, family care, honest work, generosity, patience and the growth of wisdom.",
    },
    teachings: {
      vi: [
        "Phước lành bắt đầu từ lựa chọn sống đúng đắn và gần gũi người có trí.",
        "Trách nhiệm với cha mẹ, gia đình, công việc và cộng đồng là một phần của đời sống tu học.",
        "Nhẫn nhục, khiêm cung, nghe pháp và thực hành giúp trí tuệ lớn lên.",
      ],
      en: [
        "Blessings begin with sound choices and the company of wise people.",
        "Responsibilities to parents, family, work and community belong to the path of practice.",
        "Patience, humility, listening to the Dharma and putting it into practice help wisdom grow.",
      ],
    },
    practice: {
      vi: "Chọn một điều trong kinh—như chăm sóc cha mẹ, giữ lời hứa hoặc làm việc chân chính—và thực hiện cụ thể hôm nay.",
      en: "Choose one blessing from the discourse—such as caring for a parent, keeping a promise or doing honest work—and put it into action today.",
    },
  },
  {
    id: "kinh-kalama",
    group: "sutra",
    level: "steady",
    title: { vi: "Kinh Kālāma", en: "Kālāma Sutta" },
    by: {
      vi: "Tăng Chi Bộ · AN 3.65; một số bản dịch đánh số AN 3.66",
      en: "Aṅguttara Nikāya · AN 3.65; numbered AN 3.66 in some editions",
    },
    summary: {
      vi: "Người Kālāma bối rối trước nhiều vị thầy đưa ra những giáo thuyết trái ngược. Đức Phật khuyên họ không chấp nhận một quan điểm chỉ vì nghe truyền lại, theo tập tục, suy luận hay vì kính trọng người dạy; cần xem xét phẩm chất ấy có bất thiện, gây hại hay dẫn đến khổ đau không, đồng thời tham khảo sự nhận định của người có trí.",
      en: "The Kālāmas are confused by teachers who promote conflicting doctrines. The Buddha advises them not to accept a claim merely because it is repeated, traditional, reasoned or taught by a respected teacher; they should examine whether the qualities involved are unskillful and lead to harm, while also learning from the wise.",
    },
    teachings: {
      vi: [
        "Đừng biến truyền thống, tin đồn, suy luận hay uy tín của người dạy thành lý do duy nhất để tin.",
        "Hãy xét hậu quả thực tế của tham, sân, si và những hành động phát sinh từ chúng.",
        "Sự tự kiểm chứng cần đi cùng hướng dẫn của người có kinh nghiệm và phẩm hạnh.",
      ],
      en: [
        "Tradition, rumor, reasoning or a teacher's reputation should not be the sole basis for belief.",
        "Examine the real consequences of greed, aversion, delusion and the actions that grow from them.",
        "Personal examination should be balanced by the guidance of experienced and responsible people.",
      ],
    },
    practice: {
      vi: "Trước khi chia sẻ một thông tin gây tranh cãi, hãy kiểm tra nguồn, xem xét tác động của nó và tìm thêm góc nhìn đáng tin cậy.",
      en: "Before sharing a contentious claim, check its source, consider its consequences and seek another trustworthy perspective.",
    },
  },
  {
    id: "kinh-vo-nga-tuong",
    group: "sutra",
    level: "deep",
    title: { vi: "Kinh Vô Ngã Tướng", en: "Anattalakkhaṇa Sutta" },
    by: {
      vi: "Tương Ưng Bộ · SN 22.59 · còn gọi là Kinh Năm Vị",
      en: "Saṃyutta Nikāya · SN 22.59 · also known as the Pañca Sutta",
    },
    summary: {
      vi: "Đức Phật phân tích năm uẩn—sắc, thọ, tưởng, hành và thức—để chỉ ra rằng chúng vô thường, chịu biến đổi và không thể được xem là một cái tôi có quyền làm chủ tuyệt đối. Khi thấy năm uẩn đúng như thật, người học giảm chấp thủ và hướng đến ly tham, giải thoát.",
      en: "The Buddha examines the five aggregates—form, feeling, perception, formations and consciousness—and explains why they are impermanent, subject to change and not fit to be regarded as a fully controllable self. Seeing them clearly weakens clinging and supports dispassion and liberation.",
    },
    teachings: {
      vi: [
        "Năm uẩn luôn biến đổi nên không thể là một bản ngã bất biến.",
        "Điều gì vô thường và không nằm trọn trong quyền kiểm soát không nên bị chấp là “của tôi” hay “là tôi”.",
        "Thấy rõ năm uẩn giúp tâm nhàm lìa, ly tham và buông chấp thủ.",
      ],
      en: [
        "The five aggregates change and therefore cannot be an unchanging self.",
        "What is impermanent and not fully under our control should not be clung to as “mine” or “myself.”",
        "Clear seeing of the aggregates supports disenchantment, dispassion and release from clinging.",
      ],
    },
    practice: {
      vi: "Khi một cảm xúc mạnh xuất hiện, thử nhận diện riêng cảm giác thân thể, cảm thọ, ý nghĩ và phản ứng—thay vì vội gọi tất cả là “tôi”.",
      en: "When a strong emotion appears, distinguish bodily sensations, feeling tone, thoughts and reactions instead of immediately labeling the whole experience “me.”",
    },
  },
  {
    id: "kinh-dai-bat-niet-ban",
    group: "sutra",
    level: "deep",
    title: { vi: "Kinh Đại Bát Niết-bàn", en: "Mahāparinibbāna Sutta" },
    by: {
      vi: "Trường Bộ · DN 16 · Pali Canon",
      en: "Dīgha Nikāya · DN 16 · Pali Canon",
    },
    summary: {
      vi: "Bài kinh dài thuật lại những chặng cuối trong cuộc đời Đức Phật, các cuộc đối thoại và lời dạy dành cho Tăng đoàn, chuyến đi đến Kusinārā và sự kiện Ngài nhập diệt. Văn bản kết hợp giáo huấn về đời sống cộng đồng, sự tinh cần, những nơi hành hương và việc phân chia xá-lợi.",
      en: "This long discourse recounts the Buddha's final journey, conversations and instructions to the Saṅgha, his arrival at Kusinārā and his final passing. Its narrative includes guidance on communal life, heedfulness, places of pilgrimage and the distribution of relics.",
    },
    teachings: {
      vi: [
        "Mọi hành hữu vi đều biến đổi nên người tu cần tinh cần và tỉnh giác.",
        "Pháp và Luật là điểm tựa để cộng đồng tiếp tục tu học sau khi vị thầy viên tịch.",
        "Sự tôn kính chân thật được thể hiện bằng cách sống và thực hành đúng pháp.",
      ],
      en: [
        "All conditioned things are subject to change, so practitioners should remain diligent and mindful.",
        "The Dhamma and Vinaya provide guidance for the community after its teacher has passed away.",
        "Genuine reverence is expressed through living and practicing in accordance with the teaching.",
      ],
    },
    practice: {
      vi: "Nhìn lại một điều mình đang trì hoãn và dành mười phút bắt đầu nó với tâm tinh cần, không chờ điều kiện hoàn hảo.",
      en: "Choose one task you have been postponing and spend ten mindful minutes beginning it instead of waiting for perfect conditions.",
    },
  },
  {
    id: "kinh-thien-sinh",
    group: "sutra",
    level: "starter",
    title: {
      vi: "Kinh Thiện Sinh (Kinh Giáo Thọ Thi-ca-la-việt)",
      en: "Sigālovāda Sutta",
    },
    by: {
      vi: "Trường Bộ · DN 31 · Pali Canon",
      en: "Dīgha Nikāya · DN 31 · Pali Canon",
    },
    summary: {
      vi: "Đức Phật giải thích cho người thanh niên Sigālaka ý nghĩa đạo đức của việc kính lễ sáu phương. Sáu phương được diễn giải thành những mối quan hệ và trách nhiệm trong đời sống tại gia: cha mẹ và con cái, thầy và trò, vợ chồng, bạn bè, chủ và người làm, người xuất gia và cư sĩ.",
      en: "The Buddha explains to the young householder Sigālaka the ethical meaning of honoring the six directions. The directions symbolize reciprocal responsibilities in lay life: parents and children, teachers and students, spouses, friends, employers and workers, and monastics and lay followers.",
    },
    teachings: {
      vi: [
        "Đạo đức gia đình và xã hội được xây dựng từ trách nhiệm hai chiều.",
        "Tình bạn chân thành cần sự trung thành, hỗ trợ và lời khuyên đúng lúc.",
        "Người lãnh đạo và người lao động đều có bổn phận tạo nên quan hệ công bằng, tôn trọng.",
      ],
      en: [
        "Family and social ethics are built on reciprocal responsibilities.",
        "True friendship includes loyalty, support and timely, honest counsel.",
        "Employers and workers both have duties that foster fairness and mutual respect.",
      ],
    },
    practice: {
      vi: "Chọn một mối quan hệ trong sáu phương và làm tròn một trách nhiệm cụ thể mà mình đang có với người ấy.",
      en: "Choose one relationship among the six directions and fulfill one concrete responsibility you have toward that person.",
    },
  },
  {
    id: "kinh-vu-lan-bon",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Vu Lan Bồn", en: "Ullambana Sutra" },
    by: {
      vi: "Kinh Đại thừa Hán truyền · văn bản thuộc truyền thống Phật giáo Đông Á",
      en: "Chinese-language Mahayana scripture · East Asian Buddhist tradition",
    },
    summary: {
      vi: "Kinh kể chuyện Tôn giả Mục Kiền Liên tìm cách giúp mẹ đang chịu khổ trong cảnh giới ngạ quỷ và được Đức Phật chỉ dạy về việc cúng dường chúng Tăng vào dịp kết thúc mùa an cư. Về lịch sử văn bản, tác phẩm thường được nghiên cứu trong nhóm kinh Hán truyền hình thành tại Đông Á; đồng thời, kinh có vai trò quan trọng trong lễ Vu Lan ở nhiều cộng đồng Phật giáo, với nghi thức khác nhau theo từng vùng.",
      en: "The sutra tells how Maudgalyāyana seeks help for his mother, who is suffering in the realm of hungry ghosts, and receives the Buddha's instruction to make offerings to the Saṅgha at the close of the rains retreat. In textual history, it is studied among Chinese-language scriptures that developed in East Asia; it also plays an important role in Ullambana observances, whose rituals vary by community.",
    },
    teachings: {
      vi: [
        "Lòng hiếu thảo được thể hiện bằng sự quan tâm và hành động cụ thể đối với cha mẹ.",
        "Việc tu tập và cúng dường được đặt trong tinh thần chia sẻ công đức, không chỉ cầu lợi ích riêng.",
        "Tưởng nhớ người đã khuất có thể trở thành động lực sống thiện lành với người đang hiện diện.",
      ],
      en: [
        "Filial care is expressed through concrete attention and responsible action toward one's parents.",
        "Practice and offerings are framed as acts of generosity and dedication, not merely requests for personal gain.",
        "Remembering the departed can inspire kindness toward the people who are still here.",
      ],
    },
    practice: {
      vi: "Gọi điện, thăm hỏi hoặc làm một việc thiết thực để chăm sóc cha mẹ hay người từng nuôi dưỡng mình.",
      en: "Call, visit or do something practical to care for a parent or someone who helped raise you.",
    },
  },
  {
    id: "kinh-hoa-nghiem",
    group: "sutra",
    level: "deep",
    title: {
      vi: "Kinh Hoa Nghiêm",
      en: "Avataṃsaka Sūtra (Flower Garland Sutra)",
    },
    by: {
      vi: "Đại thừa · nền tảng tư tưởng của Hoa Nghiêm tông",
      en: "Mahayana · foundational scripture of the Huayan tradition",
    },
    summary: {
      vi: "Một bộ kinh Đại thừa đồ sộ trình bày cảnh giới giác ngộ và con đường Bồ Tát qua hình ảnh pháp giới rộng lớn, nơi các sự vật và thế giới nương nhau, tương dung và không tồn tại biệt lập. Tầm nhìn này trở thành nền tảng quan trọng cho tư tưởng Hoa Nghiêm về tính tương thuộc và sự dung thông của các pháp.",
      en: "A vast Mahayana scripture portraying the awakened vision and the bodhisattva path through an immense cosmos in which phenomena and worlds arise in dependence on one another and interpenetrate rather than existing in isolation. This vision became a major foundation for Huayan thought on interdependence and the mutual inclusion of phenomena.",
    },
    teachings: {
      vi: [
        "Mỗi hiện tượng tồn tại trong mạng lưới quan hệ và điều kiện rộng lớn.",
        "Con đường Bồ Tát gắn sự phát triển trí tuệ với phụng sự tất cả chúng sinh.",
        "Cái nhìn toàn thể giúp người học vượt khỏi thói quen xem mình và thế giới là những thực thể tách rời.",
      ],
      en: [
        "Every phenomenon exists within a vast network of relationships and conditions.",
        "The bodhisattva path joins the cultivation of wisdom with service to all beings.",
        "A holistic vision challenges the habit of treating oneself and the world as separate entities.",
      ],
    },
    practice: {
      vi: "Chọn một vật quen thuộc và lần theo những con người, nguyên liệu, công sức và điều kiện đã góp phần làm nên nó.",
      en: "Choose an ordinary object and trace the people, materials, labor and conditions that made it possible.",
    },
  },

  // ---------- further introductions and reference works ----------
  // Publisher and institutional checks:
  // - Wisdom Publications / Simon & Schuster:
  //   https://www.simonandschuster.net/books/In-the-Buddhas-Words/Bhikkhu-Bodhi/The-Teachings-of-the-Buddha/9780861714919
  //   https://www.wisdomexperience.org/product/mindfulness-plain-english/
  //   https://www.simonandschuster.net/books/Opening-the-Hand-of-Thought/Kosho-Uchiyama/9780861713578
  //   https://www.wisdomexperience.org/product/noble-truths-noble-path/
  // - Shambhala Publications: https://www.shambhala.com/products/way-of-the-bodhisattva-revised-edition
  // - Oxford University Press: https://academic.oup.com/book/854 (Buddhism: A Very Short Introduction).
  // - Counterpoint / Columbia University Press: https://www.counterpointpress.com/books/the-platform-sutra/.
  // - Parallax Press: https://www.parallax.org/product/no-mud-no-lotus/ and
  //   https://www.parallax.org/product/the-world-we-have/ and
  //   https://www.parallax.org/product/living-buddha-living-christ/.
  // - Vipassana Research Institute: https://www.vridhamma.org/node/2708 (The Art of Living).
  // - Simon & Schuster: https://www.simonandschuster.net/books/Why-Buddhism-is-True/Robert-Wright/9781439195468.
  {
    id: "in-the-buddhas-words",
    group: "intro",
    level: "steady",
    title: { vi: "In the Buddha's Words", en: "In the Buddha's Words" },
    by: {
      vi: "Bhikkhu Bodhi · tuyển chọn, dịch và chú giải",
      en: "Bhikkhu Bodhi · selected, translated and introduced",
    },
    summary: {
      vi: "Tuyển tập các bài kinh từ Tam tạng Pāli, được sắp xếp thành mười chủ đề với phần dẫn nhập cho từng chương. Sách đưa người đọc đi từ đời sống gia đình, đạo đức và nghiệp đến khổ đau, giải thoát, con đường tu tập và trí tuệ, giúp nhìn thấy mối liên hệ giữa nhiều bài kinh vốn nằm ở các bộ Nikāya khác nhau.",
      en: "An anthology of discourses from the Pali Canon, arranged into ten themes with an introduction to each chapter. It moves from family life, ethics and karma to suffering, liberation, the path of practice and insight, showing how discourses from different Nikāyas fit into a broader presentation of the teaching.",
    },
    teachings: {
      vi: [
        "Đọc kinh theo chủ đề giúp nhận ra các giáo lý liên hệ và bổ sung cho nhau.",
        "Giáo pháp bàn cả đời sống tại gia lẫn con đường xuất ly và giải thoát.",
        "Bản dịch có chú giải giúp người mới đọc hiểu bối cảnh trước khi tự suy ngẫm.",
      ],
      en: [
        "Reading discourses by theme reveals how related teachings complement one another.",
        "The Buddha's teaching addresses both household life and the path of renunciation and liberation.",
        "Introductions and notes help new readers understand context before drawing conclusions.",
      ],
    },
    practice: {
      vi: "Đọc một chương cùng các bài kinh trong đó, ghi lại chủ đề chung và một điểm khác biệt giữa các bài.",
      en: "Read one chapter and its selected discourses, then note their shared theme and one difference among them.",
    },
  },
  {
    id: "noble-truths-noble-path",
    group: "intro",
    level: "steady",
    title: { vi: "Noble Truths, Noble Path", en: "Noble Truths, Noble Path" },
    by: {
      vi: "Bhikkhu Bodhi · tuyển chọn và dịch các bài kinh thuộc Tương Ưng Bộ",
      en: "Bhikkhu Bodhi · selected and translated discourses from the Saṃyutta Nikāya",
    },
    summary: {
      vi: "Tuyển tập các bài kinh thuộc Tương Ưng Bộ, được sắp xếp để làm sáng tỏ Tứ Diệu Đế và Bát Chánh Đạo. Các phần lần lượt khảo sát bản chất của khổ, nguyên nhân dẫn đến khổ, khả năng giải thoát và những yếu tố thực hành cần được phát triển trên con đường ấy.",
      en: "An anthology of discourses from the Saṃyutta Nikāya arranged to illuminate the Four Noble Truths and the Noble Eightfold Path. Its sections examine the nature of suffering, its causes, the possibility of liberation and the factors of practice to be developed along the way.",
    },
    teachings: {
      vi: [
        "Tứ Diệu Đế là khung định hướng để hiểu vấn đề con người và con đường giải thoát.",
        "Mỗi sự thật gắn với một nhiệm vụ thực hành: liễu tri, đoạn trừ, chứng ngộ và tu tập.",
        "Bát Chánh Đạo là con đường cần được phát triển, không chỉ là hệ thống khái niệm để ghi nhớ.",
      ],
      en: [
        "The Four Noble Truths provide a framework for understanding the human condition and liberation.",
        "Each truth carries a practical task: to understand, abandon, realize or develop.",
        "The Noble Eightfold Path is to be cultivated, not merely memorized as a set of concepts.",
      ],
    },
    practice: {
      vi: "Chọn một yếu tố của Bát Chánh Đạo, ghi lại biểu hiện cụ thể của nó trong công việc hoặc một mối quan hệ hôm nay.",
      en: "Choose one factor of the Noble Eightfold Path and note how it can be expressed concretely at work or in a relationship today.",
    },
  },
  {
    id: "heart-of-buddhas-teaching",
    group: "intro",
    level: "starter",
    title: { vi: "Trái Tim Của Bụt", en: "The Heart of the Buddha's Teaching" },
    by: { vi: "Thiền sư Thích Nhất Hạnh", en: "Zen Master Thich Nhat Hanh" },
    summary: {
      vi: "Tác phẩm nhập môn trình bày những giáo lý cốt yếu như Tứ Diệu Đế, Bát Chánh Đạo, Tam Pháp Ấn, Tam Giải Thoát Môn và Thất Giác Chi. Thích Nhất Hạnh kết nối các khái niệm này với đời sống hằng ngày, nhấn mạnh khả năng nhận diện và chuyển hóa khổ đau bằng chánh niệm, hiểu biết và thương yêu.",
      en: "An introduction to core Buddhist teachings, including the Four Noble Truths, Noble Eightfold Path, Three Dharma Seals, Three Doors of Liberation and Seven Factors of Awakening. Thich Nhat Hanh connects these teachings with daily life and emphasizes meeting and transforming suffering through mindfulness, understanding and compassion.",
    },
    teachings: {
      vi: [
        "Tứ Diệu Đế không chỉ mô tả khổ đau mà còn chỉ ra nguyên nhân, khả năng chấm dứt và con đường thực tập.",
        "Chánh niệm giúp tiếp xúc sâu sắc với cả khổ đau lẫn những điều kiện nuôi dưỡng hạnh phúc.",
        "Hiểu biết và thương yêu phát triển cùng nhau khi ta thấy rõ tính tương tức của đời sống.",
      ],
      en: [
        "The Four Noble Truths explain suffering, its causes, the possibility of its ending and the path of practice.",
        "Mindfulness brings us into deeper contact with both suffering and the conditions that nourish happiness.",
        "Understanding and compassion grow together when we see the interdependent nature of life.",
      ],
    },
    practice: {
      vi: "Khi gặp một điều khó chịu, thử nhận diện điều đang làm mình khổ và một điều kiện có thể giúp làm dịu nó.",
      en: "When something difficult happens, identify what is causing distress and one condition that could help ease it.",
    },
  },
  {
    id: "buddhism-very-short-introduction",
    group: "intro",
    level: "starter",
    title: {
      vi: "Buddhism: A Very Short Introduction",
      en: "Buddhism: A Very Short Introduction",
    },
    by: {
      vi: "Damien Keown · Oxford University Press",
      en: "Damien Keown · Oxford University Press",
    },
    summary: {
      vi: "Khảo luận ngắn gọn theo hướng học thuật về Đức Phật, giáo lý căn bản, nghiệp và tái sinh, các truyền thống Phật giáo tại châu Á, thiền định, đạo đức và Phật giáo ở phương Tây. Sách phù hợp với người cần một bản đồ tổng quan trước khi đi sâu vào một tông phái hay hệ thống kinh điển cụ thể.",
      en: "A concise academic survey of the Buddha, core teachings, karma and rebirth, Buddhist traditions across Asia, meditation, ethics and Buddhism in the West. It is useful for readers who want an overview before studying a particular school or body of scripture in depth.",
    },
    teachings: {
      vi: [
        "Phật giáo có lịch sử lâu dài với nhiều truyền thống và cách diễn giải khác nhau.",
        "Giáo lý cần được đặt trong bối cảnh văn hóa, lịch sử và đời sống cộng đồng.",
        "Thiền định, đạo đức và trí tuệ là những chủ đề liên hệ trong nhiều truyền thống Phật giáo.",
      ],
      en: [
        "Buddhism has a long history and includes diverse traditions and interpretations.",
        "Teachings are best understood in their historical, cultural and communal contexts.",
        "Meditation, ethics and wisdom are interconnected themes across many Buddhist traditions.",
      ],
    },
    practice: {
      vi: "Sau mỗi chương, ghi lại một điểm chung giữa các truyền thống và một điểm khác biệt cần tìm hiểu thêm.",
      en: "After each chapter, note one theme shared by different traditions and one difference you want to investigate further.",
    },
  },
  {
    id: "foundations-of-buddhism",
    group: "intro",
    level: "deep",
    title: {
      vi: "The Foundations of Buddhism",
      en: "The Foundations of Buddhism",
    },
    by: {
      vi: "Rupert Gethin · Oxford University Press",
      en: "Rupert Gethin · Oxford University Press",
    },
    summary: {
      vi: "Nghiên cứu có hệ thống về những nền tảng tư tưởng và thực hành trong các truyền thống Phật giáo. Rupert Gethin khảo sát cuộc đời Đức Phật, lịch sử văn bản, Tứ Diệu Đế, đời sống xuất gia và tại gia, nghiệp và tái sinh, cũng như lý tưởng Bồ Tát, với trọng tâm là những chủ đề tạo nên di sản chung giữa các truyền thống.",
      en: "A systematic study of foundational ideas and practices across Buddhist traditions. Rupert Gethin examines the Buddha's life, textual history, the Four Noble Truths, monastic and lay life, karma and rebirth, and the bodhisattva ideal, focusing on themes that form a shared Buddhist heritage.",
    },
    teachings: {
      vi: [
        "Muốn hiểu Phật giáo cần khảo sát cả văn bản, thực hành và bối cảnh lịch sử.",
        "Đời sống xuất gia và tại gia có những vai trò khác nhau nhưng cùng nằm trong lịch sử Phật giáo.",
        "Các truyền thống chia sẻ nhiều nền tảng nhưng không vì thế mà đồng nhất về giáo lý hay phương pháp.",
      ],
      en: [
        "Understanding Buddhism requires attention to texts, practices and historical context.",
        "Monastic and lay lives have different roles within the history of Buddhism.",
        "Traditions share important foundations without being identical in doctrine or method.",
      ],
    },
    practice: {
      vi: "Lập bảng so sánh Theravāda, Đại thừa và Kim Cương thừa theo ba tiêu chí: văn bản, lý tưởng tu tập và phương pháp thực hành.",
      en: "Create a comparison chart of Theravada, Mahayana and Vajrayana using three headings: texts, spiritual ideals and methods of practice.",
    },
  },
  {
    id: "phap-bao-dan-kinh",
    group: "intro",
    level: "deep",
    title: { vi: "Kinh Pháp Bảo Đàn", en: "The Platform Sutra" },
    by: {
      vi: "Truyền thống quy thuộc Lục Tổ Huệ Năng · bản dịch Red Pine",
      en: "Traditionally attributed to the Sixth Patriarch Huineng · translated by Red Pine",
    },
    summary: {
      vi: "Văn bản nền tảng của Thiền/Chan, kết hợp tự thuật và những bài giảng được truyền lại của Huệ Năng, vị Tổ thứ sáu trong dòng Thiền Trung Hoa. Tác phẩm bàn về kiến tánh, trí tuệ Bát Nhã, tâm không chấp trước và sự tu tập ngay trong đời sống; đây là văn bản của truyền thống Thiền, không phải bài kinh được quy cho Đức Phật Thích Ca.",
      en: "A foundational Chan/Zen text combining an account of Huineng's life with teachings attributed to the Sixth Patriarch of Chinese Chan. It addresses direct awakening, prajna wisdom, non-attachment and practice in everyday life; it is a Chan lineage text, not a discourse attributed to Shakyamuni Buddha.",
    },
    teachings: {
      vi: [
        "Trí tuệ không chỉ đến từ tích lũy kiến thức mà còn từ sự thấy biết trực tiếp.",
        "Không chấp trước không có nghĩa là thờ ơ với cuộc đời.",
        "Tu tập cần được thể hiện trong cách sống và cách đối diện với mọi hoàn cảnh.",
      ],
      en: [
        "Wisdom involves direct seeing, not merely the accumulation of information.",
        "Non-attachment does not mean indifference to life.",
        "Practice is expressed in how we live and meet changing circumstances.",
      ],
    },
    practice: {
      vi: "Khi làm một việc thường ngày, thử nhận biết tâm đang bám vào kết quả, danh tiếng hay ý niệm về bản thân ở điểm nào.",
      en: "During an ordinary task, notice where the mind is clinging to a result, reputation or idea of self.",
    },
  },

  // ---------- meditation manuals and applied practice ----------
  {
    id: "mindfulness-in-plain-english",
    group: "practice",
    level: "starter",
    title: {
      vi: "Mindfulness in Plain English",
      en: "Mindfulness in Plain English",
    },
    by: { vi: "Bhante Henepola Gunaratana", en: "Bhante Henepola Gunaratana" },
    summary: {
      vi: "Cẩm nang thực hành thiền minh sát dành cho người mới và người muốn hệ thống hóa việc ngồi thiền. Tác giả giải thích mục đích của chánh niệm, cách chuẩn bị và duy trì thời ngồi, những trở ngại thường gặp, vai trò của định tâm và phần thực tập tâm từ trong ấn bản mở rộng.",
      en: "A practical guide to insight meditation for beginners and readers who want to bring structure to their sitting practice. The author explains the purpose of mindfulness, preparing for and maintaining a session, common difficulties, concentration and loving-kindness practice in the expanded edition.",
    },
    teachings: {
      vi: [
        "Thiền là quá trình rèn luyện chú ý và hiểu biết, không phải ép tâm trống rỗng.",
        "Khi xao lãng được nhận ra, người tập nhẹ nhàng trở về đối tượng mà không tự trách.",
        "Kiên trì đều đặn và thái độ cởi mở quan trọng hơn việc chạy theo trải nghiệm đặc biệt.",
      ],
      en: [
        "Meditation trains attention and understanding; it is not an attempt to force the mind to become blank.",
        "When distraction is noticed, return gently to the object without self-criticism.",
        "Steady practice and an open attitude matter more than chasing unusual experiences.",
      ],
    },
    practice: {
      vi: "Ngồi yên năm phút, chọn cảm giác hơi thở làm điểm tựa và mỗi lần nhận ra mình xao lãng thì nhẹ nhàng quay lại.",
      en: "Sit for five minutes with the sensations of breathing as your anchor, gently returning whenever you notice distraction.",
    },
  },
  {
    id: "way-of-the-bodhisattva",
    group: "practice",
    level: "deep",
    title: { vi: "Nhập Bồ Tát Hạnh", en: "The Way of the Bodhisattva" },
    by: {
      vi: "Tịch Thiên (Śāntideva) · bản dịch Padmakara Translation Group",
      en: "Śāntideva · translated by the Padmakara Translation Group",
    },
    summary: {
      vi: "Tác phẩm luận thi bằng tiếng Phạn thường được gọi là Bodhicaryāvatāra, trình bày con đường phát khởi và nuôi dưỡng tâm Bồ-đề. Các chương bàn về nhận diện tâm giác ngộ, sám hối, tinh tấn, nhẫn nhục, thiền định và trí tuệ, với mục tiêu kết hợp lòng từ bi rộng lớn cùng sự hiểu biết sâu sắc.",
      en: "This Sanskrit philosophical poem, known as the Bodhicaryāvatāra, presents the cultivation of the mind of awakening. Its chapters address generating bodhicitta, confession, diligence, patience, meditation and wisdom, joining expansive compassion with deep understanding.",
    },
    teachings: {
      vi: [
        "Tâm Bồ-đề là lời nguyện hướng đến giác ngộ vì lợi ích của tất cả chúng sinh.",
        "Nhẫn nhục và tinh tấn giúp lòng từ bi đứng vững trước nghịch cảnh.",
        "Trí tuệ về tính Không giúp hành thiện mà không cố chấp vào cái tôi hay công trạng.",
      ],
      en: [
        "Bodhicitta is the aspiration to awaken for the benefit of all beings.",
        "Patience and diligence help compassion remain steady in difficult circumstances.",
        "Wisdom of emptiness supports compassionate action without fixation on self or merit.",
      ],
    },
    practice: {
      vi: "Trước một việc thiện hôm nay, phát nguyện làm việc ấy vì lợi ích rộng hơn bản thân và thực hiện mà không đòi hỏi được ghi nhận.",
      en: "Before doing one good deed today, dedicate it to a benefit wider than yourself and carry it out without seeking recognition.",
    },
  },
  {
    id: "opening-the-hand-of-thought",
    group: "practice",
    level: "steady",
    title: {
      vi: "Opening the Hand of Thought",
      en: "Opening the Hand of Thought",
    },
    by: {
      vi: "Kosho Uchiyama · biên tập bởi Jisho Warner, Tom Wright và Shohaku Okumura",
      en: "Kosho Uchiyama · edited by Jisho Warner, Tom Wright and Shohaku Okumura",
    },
    summary: {
      vi: "Một hướng dẫn thực hành Thiền Tào Động tập trung vào zazen—ngồi thiền với tư thế, hơi thở và thái độ đúng đắn. Uchiyama giải thích cách nhận biết dòng suy nghĩ mà không chạy theo hay đàn áp chúng, đồng thời liên hệ việc ngồi thiền với cách sống bình an và có trách nhiệm giữa đời thường.",
      en: "A guide to Soto Zen practice centered on zazen and the relationship between posture, breathing and attitude. Uchiyama explains how to recognize thoughts without following or suppressing them, and connects seated meditation with living responsibly and peacefully in everyday life.",
    },
    teachings: {
      vi: [
        "Ngồi thiền không phải phương tiện để săn tìm một trạng thái đặc biệt.",
        "Suy nghĩ có thể xuất hiện mà người tập không cần chạy theo hoặc đàn áp chúng.",
        "Zazen có ý nghĩa khi được nối liền với cách sống và ứng xử hằng ngày.",
      ],
      en: [
        "Sitting meditation is not a device for chasing a special state.",
        "Thoughts may arise without requiring the practitioner to follow or suppress them.",
        "Zazen becomes meaningful when integrated with daily conduct and relationships.",
      ],
    },
    practice: {
      vi: "Ngồi thẳng lưng trong ba phút, để suy nghĩ đến rồi đi, và nhẹ nhàng trở về tư thế cùng sự hiện diện của thân.",
      en: "Sit upright for three minutes, allowing thoughts to come and go while gently returning to posture and bodily presence.",
    },
  },
  {
    id: "no-mud-no-lotus",
    group: "practice",
    level: "starter",
    title: { vi: "No Mud, No Lotus", en: "No Mud, No Lotus" },
    by: { vi: "Thiền sư Thích Nhất Hạnh", en: "Zen Master Thich Nhat Hanh" },
    summary: {
      vi: "Sách hướng dẫn tiếp xúc với khổ đau thay vì phủ nhận, né tránh hay tìm cách lấp đầy nó bằng tiêu thụ và xao lãng. Qua dừng lại, thở chánh niệm và tập trung sâu, người đọc học cách ôm ấp cảm xúc khó khăn, nhận diện điều kiện gây khổ và nuôi dưỡng niềm vui từ những điều kiện lành mạnh đang có.",
      en: "This book encourages readers to meet suffering rather than deny it, avoid it or cover it with consumption and distraction. Through stopping, mindful breathing and concentration, readers learn to embrace difficult feelings, recognize conditions that cause distress and nourish joy from the wholesome conditions already present.",
    },
    teachings: {
      vi: [
        "Chuyển hóa khổ đau bắt đầu bằng việc nhận diện và tiếp xúc với nó một cách tỉnh thức.",
        "Né tránh cảm xúc khó chịu có thể khiến ta bỏ lỡ cơ hội hiểu nguyên nhân của chúng.",
        "Niềm vui có thể được nuôi dưỡng ngay trong hiện tại bằng những điều kiện lành mạnh.",
      ],
      en: [
        "Transforming suffering begins with recognizing and meeting it mindfully.",
        "Avoiding difficult feelings can prevent us from understanding their causes.",
        "Joy can be nourished in the present through wholesome conditions.",
      ],
    },
    practice: {
      vi: "Khi có cảm xúc khó chịu, dừng lại, thở chậm và gọi tên cảm xúc ấy trước khi quyết định phải làm gì.",
      en: "When an unpleasant emotion arises, pause, breathe slowly and name the feeling before deciding what to do.",
    },
  },
  {
    id: "art-of-living-vipassana",
    group: "practice",
    level: "steady",
    title: {
      vi: "The Art of Living: Vipassana Meditation as Taught by S. N. Goenka",
      en: "The Art of Living: Vipassana Meditation as Taught by S. N. Goenka",
    },
    by: {
      vi: "William Hart · dựa trên bài giảng và hướng dẫn của S. N. Goenka",
      en: "William Hart · based on the talks and guidance of S. N. Goenka",
    },
    summary: {
      vi: "Giới thiệu phương pháp thiền Vipassanā theo truyền thống giảng dạy của S. N. Goenka. Sách giải thích việc quan sát hơi thở, cảm giác trên thân và phản ứng của tâm để phát triển tuệ quán cùng tâm xả; nội dung cũng gồm các câu chuyện và phần giải đáp thắc mắc của người học.",
      en: "An introduction to Vipassana meditation as taught by S. N. Goenka. The book explains observing the breath, bodily sensations and mental reactions to develop insight and equanimity; it also includes stories and answers to students' questions.",
    },
    teachings: {
      vi: [
        "Quan sát trực tiếp cảm giác giúp nhận ra tính sinh diệt của trải nghiệm.",
        "Phản ứng tham muốn và chống đối có thể được nhận diện thay vì tự động làm theo.",
        "Tâm xả được rèn luyện bằng sự quan sát cân bằng, không phải bằng thờ ơ.",
      ],
      en: [
        "Direct observation of sensations can reveal the changing nature of experience.",
        "Craving and aversion can be noticed rather than followed automatically.",
        "Equanimity is cultivated through balanced observation, not indifference.",
      ],
    },
    practice: {
      vi: "Trong một phút, nhận biết các cảm giác đang có ở bàn tay mà không vội gọi chúng là dễ chịu hay khó chịu.",
      en: "For one minute, notice the sensations in your hands without immediately labeling them pleasant or unpleasant.",
    },
  },

  // ---------- Buddhism in dialogue with society and the wider world ----------
  {
    id: "the-world-we-have",
    group: "world",
    level: "steady",
    title: { vi: "The World We Have", en: "The World We Have" },
    by: { vi: "Thiền sư Thích Nhất Hạnh", en: "Zen Master Thich Nhat Hanh" },
    summary: {
      vi: "Tác phẩm nhìn các khủng hoảng môi trường và xã hội qua giáo lý vô thường, tương tức và trách nhiệm tập thể. Thích Nhất Hạnh kết hợp suy tư Phật học với những đề xuất thực tế về tiêu thụ có ý thức, giảm tác động lên môi trường và xây dựng cộng đồng biết chăm sóc Trái Đất.",
      en: "This book considers environmental and social crises through impermanence, interbeing and collective responsibility. Thich Nhat Hanh combines Buddhist reflection with practical proposals for mindful consumption, reducing environmental impact and building communities that care for the Earth.",
    },
    teachings: {
      vi: [
        "Khủng hoảng môi trường không tách rời cách con người tiêu thụ và tổ chức đời sống.",
        "Thấy rõ tính tương thuộc giúp mở rộng trách nhiệm từ cá nhân đến cộng đồng và hệ sinh thái.",
        "Chuyển đổi bền vững cần kết hợp nhận thức, lựa chọn hằng ngày và hành động tập thể.",
      ],
      en: [
        "Environmental crises are connected to how people consume and organize their lives.",
        "Seeing interdependence expands responsibility from individuals to communities and ecosystems.",
        "Lasting change requires awareness, daily choices and collective action.",
      ],
    },
    practice: {
      vi: "Chọn một thay đổi nhỏ có thể duy trì—như đi bộ quãng ngắn, giảm đồ dùng một lần hoặc mua ít hơn—và thực hiện trong tuần này.",
      en: "Choose one sustainable change—such as walking a short trip, reducing single-use items or buying less—and practice it this week.",
    },
  },
  {
    id: "living-buddha-living-christ",
    group: "world",
    level: "steady",
    title: {
      vi: "Living Buddha, Living Christ",
      en: "Living Buddha, Living Christ",
    },
    by: { vi: "Thiền sư Thích Nhất Hạnh", en: "Zen Master Thich Nhat Hanh" },
    summary: {
      vi: "Một cuộc đối thoại liên tôn, trong đó Thích Nhất Hạnh suy ngẫm về những điểm gặp gỡ và khác biệt giữa truyền thống Phật giáo và Kitô giáo. Tác phẩm bàn về sự hiện diện, cầu nguyện, chánh niệm, tình thương và hòa bình, khuyến khích hiểu sâu truyền thống của mình đồng thời tôn trọng chiều sâu tâm linh của người khác.",
      en: "An interfaith dialogue in which Thich Nhat Hanh reflects on both meeting points and differences between Buddhist and Christian traditions. The book explores presence, prayer, mindfulness, love and peace, encouraging readers to deepen their own tradition while respecting the spiritual depth of others.",
    },
    teachings: {
      vi: [
        "Đối thoại chân thành bắt đầu bằng lắng nghe và tìm hiểu trước khi phán xét.",
        "Có thể học hỏi từ truyền thống khác mà không cần xóa bỏ căn tính hay khác biệt của mình.",
        "Đời sống tâm linh cần được thể hiện thành lòng thương và hành động xây dựng hòa bình.",
      ],
      en: [
        "Honest dialogue begins with listening and understanding before judgment.",
        "We can learn from another tradition without erasing our own identity or real differences.",
        "Spiritual life should find expression in compassion and actions that build peace.",
      ],
    },
    practice: {
      vi: "Trò chuyện với một người có niềm tin khác mình bằng cách đặt câu hỏi để hiểu, không nhằm tranh luận để thắng.",
      en: "Speak with someone whose beliefs differ from yours, asking questions to understand rather than to win an argument.",
    },
  },
  {
    id: "why-buddhism-is-true",
    group: "world",
    level: "steady",
    title: { vi: "Why Buddhism Is True", en: "Why Buddhism Is True" },
    by: {
      vi: "Robert Wright · góc nhìn tâm lý học tiến hóa và khoa học nhận thức",
      en: "Robert Wright · an evolutionary psychology and cognitive-science perspective",
    },
    summary: {
      vi: "Một khảo luận hiện đại, mang tính diễn giải cá nhân, kết nối một số ý tưởng Phật giáo về khổ đau, nhận thức và thiền định với tâm lý học tiến hóa và khoa học nhận thức. Đây không phải kinh điển hay giáo trình đại diện cho mọi truyền thống Phật giáo; giá trị của sách nằm ở việc đặt các thực hành thiền và quan niệm về tâm trí vào đối thoại với khoa học đương đại.",
      en: "A contemporary work of personal interpretation connecting selected Buddhist ideas about suffering, perception and meditation with evolutionary psychology and cognitive science. It is neither a Buddhist scripture nor a textbook representing every Buddhist tradition; its value lies in bringing meditation and views of the mind into conversation with modern science.",
    },
    teachings: {
      vi: [
        "Nhận thức của con người chịu ảnh hưởng từ những khuynh hướng tâm lý và tiến hóa.",
        "Thiền có thể giúp quan sát ham muốn, phản ứng và câu chuyện mà tâm tạo ra.",
        "Đối thoại với khoa học cần giữ phân biệt giữa dữ liệu thực nghiệm, diễn giải và niềm tin tôn giáo.",
      ],
      en: [
        "Human perception is shaped by psychological and evolutionary tendencies.",
        "Meditation can help us observe desires, reactions and the stories constructed by the mind.",
        "Dialogue with science requires distinguishing empirical evidence, interpretation and religious belief.",
      ],
    },
    practice: {
      vi: "Khi có một nhận định mạnh về bản thân hay người khác, ghi lại bằng chứng quan sát được và phần nào chỉ là diễn giải của mình.",
      en: "When you form a strong judgment about yourself or someone else, write down what you directly observed and what you have inferred.",
    },
  },
];

/** A gentle reading order, from first steps to deeper study. */
export const READING_PATH: readonly {
  key: "begin" | "practice" | "deepen";
  ids: readonly string[];
}[] = [
  {
    key: "begin",
    ids: [
      "duc-phat-da-day-gi",
      "duong-xua-may-trang",
      "kinh-chuyen-phap-luan",
      "heart-of-buddhas-teaching",
      "in-the-buddhas-words",
      "noble-truths-noble-path",
      "buddhism-very-short-introduction",
    ],
  },
  {
    key: "practice",
    ids: [
      "dhammapada",
      "phep-la-tinh-thuc",
      "an-lac-tung-buoc-chan",
      "mindfulness-in-plain-english",
      "no-mud-no-lotus",
    ],
  },
  {
    key: "deepen",
    ids: [
      "tam-kinh",
      "kim-cang",
      "phap-hoa",
      "kinh-niem-xu",
      "kinh-vo-nga-tuong",
      "way-of-the-bodhisattva",
      "phap-bao-dan-kinh",
      "foundations-of-buddhism",
      "kinh-hoa-nghiem",
    ],
  },
];

/** The book to feature on a given day (stable for the whole day, rotating through the shelf). */
export function bookOfTheDay(date: Date = new Date()): DharmaBook {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return BOOKS[day % BOOKS.length];
}
