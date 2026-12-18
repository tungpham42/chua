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

export const BOOK_GROUPS: readonly BookGroup[] = ["sutra", "intro", "practice", "world"];

export const BOOKS: readonly DharmaBook[] = [
  // ---------- kinh điển / the sutras ----------
  {
    id: "dhammapada",
    group: "sutra",
    level: "starter",
    title: { vi: "Kinh Pháp Cú", en: "Dhammapada" },
    by: { vi: "Tam tạng Pali · Tiểu bộ kinh", en: "Pali Canon · Khuddaka Nikaya" },
    summary: {
      vi: "423 bài kệ ngắn, chia thành 26 phẩm, nói về tâm, lời nói, việc làm và con đường đến an lạc. Ngắn gọn nên rất dễ mở ra đọc một bài mỗi ngày.",
      en: "423 short verses in 26 chapters on the mind, speech, action and the road to peace. Brief enough to open for one verse a day.",
    },
    teachings: {
      vi: ["Tâm dẫn đầu mọi việc: tâm trong sáng thì lời nói và hành động cũng sáng.", "Hận thù chỉ chấm dứt bằng lòng không hận thù.", "Mỗi người là chủ của con đường mình đi."],
      en: ["The mind leads everything: a clear mind shapes clear words and deeds.", "Hatred ends only through freedom from hatred.", "Each of us is the one who walks our own path."],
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
      vi: ["Làm việc thiện mà không giữ ý niệm “ta làm, người nhận”.", "Mọi hình tướng đều vô thường như bọt nước, giấc mộng.", "Tâm tự do là tâm không trụ vào đâu mà vẫn khởi lên lòng thương."],
      en: ["Do good without holding on to “I give, you receive”.", "Every appearance is as fleeting as a bubble or a dream.", "A free mind rests nowhere and still gives rise to kindness."],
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
      vi: "Bản kinh ngắn nhất, trong đó Bồ Tát Quán Tự Tại nói với Tôn giả Xá Lợi Phất về tánh Không của năm uẩn và kết thúc bằng một câu thần chú.",
      en: "The shortest of the great sutras: Avalokiteshvara tells Shariputra how the five aggregates are empty, and closes with a mantra.",
    },
    teachings: {
      vi: ["Sắc không khác không, không không khác sắc: mọi sự nương nhau mà có.", "Không có gì tồn tại độc lập, vì vậy không có gì cần nắm chặt.", "Thấy được điều này thì vượt qua mọi khổ ách."],
      en: ["Form is not other than emptiness: everything exists through everything else.", "Nothing stands alone, so there is nothing to grip tightly.", "Seeing this frees us from suffering."],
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
    by: { vi: "Diệu Pháp Liên Hoa · Đại thừa", en: "Saddharma Pundarika · Mahayana" },
    summary: {
      vi: "Bộ kinh giàu hình ảnh nhất của Đại thừa, kể bằng các ẩn dụ như căn nhà lửa, người con lưu lạc và viên ngọc trong áo, để nói rằng mọi chúng sinh đều có thể thành Phật.",
      en: "The most vividly told Mahayana sutra, using parables such as the burning house, the lost son and the jewel in the robe to say that every being can awaken.",
    },
    teachings: {
      vi: ["Có nhiều phương tiện nhưng chỉ một mục đích: giác ngộ.", "Không ai bị bỏ lại phía sau.", "Đức Phật là sự sống bao la, không chỉ là một con người trong lịch sử."],
      en: ["Many skillful means, one aim: awakening.", "No one is left behind.", "The Buddha is a boundless life, not only a figure in history."],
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
      vi: "Đức Phật tự nói, không ai hỏi, về cõi Cực Lạc phương Tây và cách nhất tâm niệm danh hiệu Phật A Di Đà. Đây là bản kinh được tụng nhiều nhất ở Việt Nam.",
      en: "Unprompted, the Buddha describes the Western Pure Land and how to hold Amitabha's name with a single mind. It is the most chanted sutra in Vietnam.",
    },
    teachings: {
      vi: ["Niệm Phật là cách thu gom một tâm tán loạn.", "Cõi Cực Lạc là hình ảnh của một tâm thanh tịnh, an lành.", "Nguyện và hạnh đi cùng nhau."],
      en: ["Reciting the name gathers a scattered mind.", "The Pure Land is a picture of a calm, clear heart.", "Aspiration and action walk together."],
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
      vi: ["Một lời nguyện lớn có thể đổi cả một đời.", "Lòng từ bi không chừa ai ra ngoài.", "Cõi an lạc được dựng nên từ hạnh lành."],
      en: ["One great vow can change a whole life.", "Compassion leaves no one out.", "A peaceful world is built from good conduct."],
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
    by: { vi: "Địa Tạng Bồ Tát Bản Nguyện · Đại thừa", en: "Original Vows of Ksitigarbha · Mahayana" },
    summary: {
      vi: "Kể về lòng hiếu của Bồ Tát Địa Tạng khi còn là một người con gái cứu mẹ, và đại nguyện độ chúng sinh cho đến khi địa ngục trống không. Thường được tụng vào mùa Vu Lan và khi cầu siêu.",
      en: "Tells of Ksitigarbha's filial devotion in an earlier life and the vow to serve beings until the hells are empty. Often chanted in the Vu Lan season and for the departed.",
    },
    teachings: {
      vi: ["Hiếu đạo là gốc của đạo lành.", "Không có ai quá tối tăm để không được thương.", "Phước lành của mình có thể hồi hướng cho người đã khuất."],
      en: ["Gratitude to parents is the root of goodness.", "No one is too lost to be loved.", "We can dedicate our merit to those who have passed."],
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
      vi: ["Lòng từ bi bắt đầu bằng sự lắng nghe.", "Giúp người đúng cách là hiện ra đúng hình dạng họ cần.", "Sự bình an có thể ban cho người khác như một món quà."],
      en: ["Compassion begins with listening.", "Helping well means meeting people in the form they need.", "Fearlessness can be offered as a gift."],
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
    by: { vi: "Đà-la-ni của Bồ Tát Quán Thế Âm · Đại thừa", en: "Dharani of Avalokiteshvara · Mahayana" },
    summary: {
      vi: "Bài chú dài được tụng nhiều nhất trong các chùa Việt Nam, gắn với Bồ Tát Quán Thế Âm nghìn tay nghìn mắt. Người ta thường tụng thầm hoặc thành tiếng mỗi sáng, lấy âm điệu đều đặn làm chỗ nương cho tâm lắng lại.",
      en: "The longest and most widely chanted mantra in Vietnamese temples, linked to the thousand-armed, thousand-eyed Avalokiteshvara. It is often recited each morning, its steady rhythm giving the mind a place to settle.",
    },
    teachings: {
      vi: ["Thiên thủ thiên nhãn là hình ảnh của lòng thương có đủ tay để giúp và đủ mắt để thấy.", "Tụng đọc đều đặn là cách gom tâm tán loạn về một nhịp.", "Lòng đại bi bắt đầu từ chính mình rồi mới lan ra mọi người."],
      en: ["The thousand hands and eyes picture a kindness with hands enough to help and eyes enough to see.", "Steady recitation gathers a scattered mind into one rhythm.", "Great compassion begins with ourselves, then spreads to everyone."],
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
    by: { vi: "Đại thừa · Thiền và Mật", en: "Mahayana · Chan and esoteric streams" },
    summary: {
      vi: "Bắt đầu từ lúc Tôn giả A Nan suýt sa vào cám dỗ, kinh đi sâu vào bản chất của tâm, của thấy nghe hay biết, và những chướng ngại trên đường thiền định.",
      en: "Opening with Ananda nearly falling to temptation, it explores the nature of mind, of seeing and hearing, and the obstacles met in meditation.",
    },
    teachings: {
      vi: ["Cái biết là một, dù mắt thấy tai nghe khác nhau.", "Tâm xao động che khuất bản tánh sáng suốt.", "Thiền định cần trí tuệ đi cùng."],
      en: ["Awareness is one, though the eye and ear differ.", "A restless mind hides our clear nature.", "Meditation needs wisdom beside it."],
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
      vi: ["Đạo tràng ở ngay giữa đời thường.", "Bất nhị: không tách phiền não ra khỏi giác ngộ.", "Im lặng đôi khi là lời dạy sâu nhất."],
      en: ["The practice hall is everyday life.", "Non-duality: do not split troubles from awakening.", "Sometimes silence is the deepest teaching."],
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
      vi: ["Học Phật là học cách sống tỉnh táo.", "Nhân quả là nền của đạo đức.", "Hiểu trước, tin sau, rồi hành."],
      en: ["Studying the Dharma is learning to live clearly.", "Cause and effect is the ground of ethics.", "Understand first, trust next, then practice."],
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
      vi: ["Đức Phật là một con người có thật, đi bộ, ăn cơm, mệt và vui.", "Giáo pháp lớn lên từ những chuyện rất đời thường.", "Tăng thân là nơi nuôi dưỡng người tu."],
      en: ["The Buddha was a real person who walked, ate, tired and laughed.", "The teaching grew out of very ordinary events.", "Community feeds those who practice."],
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
      vi: ["Phép lạ là sống trọn vẹn trong giây phút này.", "Việc nhỏ làm bằng tâm tỉnh thức là thiền.", "Hơi thở là chiếc cầu trở về với mình."],
      en: ["The miracle is being fully in this moment.", "Small tasks done mindfully are meditation.", "The breath is a bridge back to yourself."],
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
      vi: ["Khổ có nguyên nhân và có thể chấm dứt.", "Bát Chánh Đạo là con đường thực hành cụ thể.", "Nghiệp là hành động có chủ ý, không phải số phận."],
      en: ["Suffering has a cause and can end.", "The Eightfold Path is a concrete way to practice.", "Karma is intentional action, not fate."],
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
      vi: ["Tứ Diệu Đế là cốt lõi của giáo pháp.", "Vô ngã: không có một cái “tôi” cố định.", "Thiền là rèn luyện tâm, không phải trốn đời."],
      en: ["The Four Noble Truths are the heart of the teaching.", "Non-self: there is no fixed “I”.", "Meditation trains the mind; it is not an escape."],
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
      vi: ["Bình an không ở cuối đường, nó nằm trong bước chân.", "Một nụ cười nhẹ làm dịu cả thân lẫn tâm.", "Tiếng chuông là lời nhắc trở về."],
      en: ["Peace is not at the end of the road; it is in the step.", "A gentle smile eases body and mind.", "A bell is a reminder to come home."],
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
      vi: ["Giận là một năng lượng cần được chăm sóc, không phải kẻ thù.", "Thở và đi chậm giúp ta không nói lời khó rút lại.", "Hiểu nỗi khổ của người kia làm cơn giận tan dần."],
      en: ["Anger is an energy to tend, not an enemy.", "Breathing and slow walking keep us from words we can't take back.", "Understanding the other's suffering melts anger."],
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
      vi: ["Thân ngay thẳng, hơi thở đều, tâm sẽ lắng dần.", "Vọng tưởng đến thì biết, không theo, không đuổi.", "Đều đặn mỗi ngày quan trọng hơn ngồi lâu một lần."],
      en: ["Upright body, even breath, and the mind settles.", "When thoughts come, know them; do not follow or chase.", "Daily steadiness matters more than one long sit."],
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
      vi: ["Thiền có gương mặt và hơi thở rất Việt Nam.", "Các thiền sư sống giữa đời, gắn với dân và nước.", "Mỗi vị để lại một cách nhìn riêng."],
      en: ["Zen here has a distinctly Vietnamese face.", "The masters lived among the people and the country.", "Each left a way of seeing of their own."],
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
      vi: ["Tâm người mới còn nhiều khả năng, tâm người rành rẽ thì ít.", "Ngồi thiền không để đạt được gì, chỉ để ngồi.", "Hơi thở là cánh cửa quay hai chiều."],
      en: ["A beginner's mind holds many possibilities; an expert's few.", "We sit not to gain something but simply to sit.", "The breath is a swinging door."],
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
    by: { vi: "Ajahn Chah (Jack Kornfield & Paul Breiter biên soạn)", en: "Ajahn Chah (compiled by Jack Kornfield & Paul Breiter)" },
    summary: {
      vi: "Những lời dạy ngắn của một thiền sư trong truyền thống rừng Thái Lan, bằng ví dụ giản dị và thường rất hài hước.",
      en: "Short teachings of a Thai Forest tradition master, given in plain images and often with humor.",
    },
    teachings: {
      vi: ["Để tâm yên như mặt nước trong rừng, mọi thứ tự hiện rõ.", "Buông bỏ là con đường, không phải thất bại.", "Tu tập ngay trong sinh hoạt thường ngày."],
      en: ["Let the mind be still as a forest pool and everything shows itself.", "Letting go is the path, not a loss.", "Practice right inside daily life."],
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
    by: { vi: "Đạt Lai Lạt Ma & Howard Cutler", en: "Dalai Lama & Howard Cutler" },
    summary: {
      vi: "Cuộc trò chuyện giữa Đức Đạt Lai Lạt Ma và một bác sĩ tâm thần phương Tây về việc rèn luyện tâm để có hạnh phúc bền lâu.",
      en: "A conversation between the Dalai Lama and a Western psychiatrist about training the mind for lasting happiness.",
    },
    teachings: {
      vi: ["Hạnh phúc có thể được rèn luyện như một kỹ năng.", "Lòng từ bi nuôi dưỡng cả người cho lẫn người nhận.", "Điều kiện bên ngoài ít quyết định bằng cách ta nhìn."],
      en: ["Happiness can be trained like a skill.", "Compassion feeds giver and receiver alike.", "Outer conditions matter less than how we see."],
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
    title: { vi: "Tạng Thư Sống Chết", en: "The Tibetan Book of Living and Dying" },
    by: { vi: "Sogyal Rinpoche", en: "Sogyal Rinpoche" },
    summary: {
      vi: "Giới thiệu truyền thống Phật giáo Tây Tạng về vô thường, cái chết, trạng thái trung ấm và cách sống để chuẩn bị cho một cái chết bình thản.",
      en: "An introduction to the Tibetan view of impermanence, death, the in-between state and living in a way that prepares for a peaceful death.",
    },
    teachings: {
      vi: ["Nhớ về cái chết làm đời sống thêm trân quý.", "Thiền giúp ta làm quen với sự thay đổi.", "Người sắp đi cần sự có mặt dịu dàng của người ở lại."],
      en: ["Remembering death makes life more precious.", "Meditation helps us grow familiar with change.", "Those who are dying need the gentle presence of those who stay."],
    },
    practice: {
      vi: "Nghĩ về một điều bạn trân trọng và nói lời cảm ơn với ai đó hôm nay.",
      en: "Think of one thing you treasure and thank someone today.",
    },
  },
];

/** A gentle reading order, from first steps to deeper study. */
export const READING_PATH: readonly { key: "begin" | "practice" | "deepen"; ids: readonly string[] }[] = [
  { key: "begin", ids: ["duc-phat-da-day-gi", "duong-xua-may-trang"] },
  { key: "practice", ids: ["dhammapada", "phep-la-tinh-thuc", "an-lac-tung-buoc-chan"] },
  { key: "deepen", ids: ["tam-kinh", "kim-cang", "phap-hoa"] },
];

/** The book to feature on a given day (stable for the whole day, rotating through the shelf). */
export function bookOfTheDay(date: Date = new Date()): DharmaBook {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return BOOKS[day % BOOKS.length];
}
