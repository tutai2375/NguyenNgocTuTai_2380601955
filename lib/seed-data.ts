import type {
  AnswerOptionKey,
  Exam,
  ExamAttempt,
  ExamPart,
  PassageGroup,
  Question,
} from './types';

const OPTION_KEYS: AnswerOptionKey[] = ['A', 'B', 'C', 'D'];

interface RawQuestionSeed {
  number: number;
  part: ExamPart;
  prompt: string;
  options: [string, string, string, string];
  correctAnswer: AnswerOptionKey;
  hint: string;
  passageId?: string;
}

const PART5_BASE: RawQuestionSeed[] = [
  {
    number: 101,
    part: 5,
    prompt: 'Ms. Durkin asked for volunteers to help _____ with the employee fitness program.',
    options: ['she', 'her', 'hers', 'herself'],
    correctAnswer: 'B',
    hint: 'Sau động từ "help" cần một đại từ tân ngữ (object pronoun). Vì chủ ngữ là "Ms. Durkin" nên đáp án đúng là (B) her.',
  },
  {
    number: 102,
    part: 5,
    prompt: 'All travel expense reports must be submitted to the accounting department _____ Friday at 5:00 P.M.',
    options: ['until', 'by', 'since', 'during'],
    correctAnswer: 'B',
    hint: 'Giới từ "by" dùng để chỉ hạn chót (deadline) trước hoặc đúng thời điểm thứ Sáu lúc 5 giờ chiều.',
  },
  {
    number: 103,
    part: 5,
    prompt: 'The marketing team has worked _____ to prepare the presentation for the annual board meeting.',
    options: ['diligent', 'diligence', 'diligently', 'more diligent'],
    correctAnswer: 'C',
    hint: 'Cần trạng từ bổ nghĩa cho động từ "worked", do đó chọn (C) diligently.',
  },
  {
    number: 104,
    part: 5,
    prompt: 'Customers who register online will receive a 15 percent _____ on their first purchase.',
    options: ['discount', 'discounts', 'discounted', 'discounting'],
    correctAnswer: 'A',
    hint: 'Sau "a 15 percent" cần một danh từ số ít: "discount" (chiết khấu).',
  },
  {
    number: 105,
    part: 5,
    prompt: 'Mr. Takahashi was promoted to regional director because of his _____ leadership skills.',
    options: ['except', 'exception', 'exceptional', 'exceptionally'],
    correctAnswer: 'C',
    hint: 'Trước cụm danh từ "leadership skills" cần tính từ "exceptional" (xuất sắc).',
  },
  {
    number: 106,
    part: 5,
    prompt: 'The new software update will _____ automatically after the computer restarts.',
    options: ['install', 'installed', 'installing', 'installation'],
    correctAnswer: 'A',
    hint: 'Sau động từ khuyết thiếu "will" là động từ nguyên mẫu không "to": (A) install.',
  },
  {
    number: 107,
    part: 5,
    prompt: 'Please notify the reception desk _____ you need to reschedule your appointment.',
    options: ['if', 'despite', 'because of', 'whereas'],
    correctAnswer: 'A',
    hint: 'Theo sau là một mệnh đề điều kiện nên chọn liên từ (A) if.',
  },
  {
    number: 108,
    part: 5,
    prompt: 'The warehouse expansion project is expected to be completed _____ schedule.',
    options: ['ahead of', 'instead of', 'apart from', 'contrary'],
    correctAnswer: 'A',
    hint: 'Cụm cố định "ahead of schedule" mang nghĩa hoàn thành sớm hơn dự kiến.',
  },
  {
    number: 109,
    part: 5,
    prompt: 'Dr. Nguyen will deliver the keynote _____ at the international logistics conference next week.',
    options: ['speaker', 'address', 'audience', 'invitation'],
    correctAnswer: 'B',
    hint: 'Collocation "keynote address" nghĩa là bài phát biểu khai mạc chính.',
  },
  {
    number: 110,
    part: 5,
    prompt: 'Employees are encouraged to review the updated safety _____ posted on the company intranet.',
    options: ['procedures', 'proceed', 'procedural', 'proceeds'],
    correctAnswer: 'A',
    hint: 'Sau tính từ "updated safety" cần danh từ số nhiều "procedures" (quy trình).',
  },
  {
    number: 111,
    part: 5,
    prompt: 'The merger between Northstar Media and Pacific Press was officially _____ yesterday morning.',
    options: ['announce', 'announced', 'announcing', 'announcement'],
    correctAnswer: 'B',
    hint: 'Cấu trúc bị động "was officially + V3/ed" -> (B) announced.',
  },
  {
    number: 112,
    part: 5,
    prompt: '_____ the heavy rain, the outdoor charity concert attracted over two thousand attendees.',
    options: ['Although', 'Despite', 'However', 'Unless'],
    correctAnswer: 'B',
    hint: 'Theo sau là cụm danh từ "the heavy rain" nên dùng giới từ (B) Despite.',
  },
  {
    number: 113,
    part: 5,
    prompt: 'To ensure timely delivery, please verify that your shipping _____ is completely accurate.',
    options: ['address', 'orderly', 'package', 'confirm'],
    correctAnswer: 'A',
    hint: 'Cụm danh từ "shipping address" (địa chỉ giao hàng) phù hợp nhất với ngữ cảnh.',
  },
  {
    number: 114,
    part: 5,
    prompt: 'Our customer service hotline operates _____ the clock to assist international clients.',
    options: ['over', 'around', 'through', 'across'],
    correctAnswer: 'B',
    hint: 'Thành ngữ "around the clock" mang nghĩa hoạt động liên tục 24/7.',
  },
  {
    number: 115,
    part: 5,
    prompt: 'Ms. Park requested that copies of the quarterly report be sent to _____ department head.',
    options: ['every', 'all', 'both', 'many'],
    correctAnswer: 'A',
    hint: 'Danh từ "department head" ở dạng số ít nên chọn lượng từ (A) every.',
  },
  {
    number: 116,
    part: 5,
    prompt: 'The architectural firm presented a highly _____ design for the city library renovation.',
    options: ['innovate', 'innovative', 'innovation', 'innovator'],
    correctAnswer: 'B',
    hint: 'Sau trạng từ "highly" và trước danh từ "design" cần tính từ (B) innovative.',
  },
  {
    number: 117,
    part: 5,
    prompt: 'Neither the branch manager _____ the assistant director was available for the interview.',
    options: ['or', 'and', 'nor', 'but'],
    correctAnswer: 'C',
    hint: 'Cặp liên từ tương quan bắt buộc là "neither ... nor ...".',
  },
  {
    number: 118,
    part: 5,
    prompt: 'Quarterly profits rose _____ 12 percent following the launch of our eco-friendly product line.',
    options: ['near', 'nearly', 'nearness', 'nearest'],
    correctAnswer: 'B',
    hint: 'Cần trạng từ chỉ mức độ trước con số "12 percent": (B) nearly (gần).',
  },
  {
    number: 119,
    part: 5,
    prompt: 'Please retain your original _____ in case you wish to return or exchange the merchandise.',
    options: ['receive', 'receipt', 'receptive', 'reception'],
    correctAnswer: 'B',
    hint: 'Cần danh từ chỉ đồ vật "receipt" (hóa đơn mua hàng).',
  },
  {
    number: 120,
    part: 5,
    prompt: 'The board members unanimously approved the proposal to _____ additional research staff.',
    options: ['hire', 'hired', 'hiring', 'hireling'],
    correctAnswer: 'A',
    hint: 'Sau giới từ "to" trong cấu trúc "proposal to + V" là động từ nguyên mẫu (A) hire.',
  },
  {
    number: 121,
    part: 5,
    prompt: 'All conference attendees must wear their identification badges _____ inside the convention center.',
    options: ['while', 'during', 'since', 'throughout'],
    correctAnswer: 'A',
    hint: 'Rút gọn mệnh đề trạng ngữ chỉ thời gian với "while + cụm giới từ": while (they are) inside...',
  },
  {
    number: 122,
    part: 5,
    prompt: 'Mr. Delgado is widely regarded as one of the most _____ analysts in the financial sector.',
    options: ['rely', 'reliable', 'reliability', 'reliably'],
    correctAnswer: 'B',
    hint: 'So sánh nhất với tính từ bổ nghĩa cho danh từ "analysts": (B) reliable.',
  },
  {
    number: 123,
    part: 5,
    prompt: 'The newly leased office space is conveniently located _____ to the central subway station.',
    options: ['next', 'along', 'across', 'between'],
    correctAnswer: 'A',
    hint: 'Cụm "next to" mang nghĩa ngay cạnh ga tàu điện ngầm trung tâm.',
  },
  {
    number: 124,
    part: 5,
    prompt: 'The regional manager requested that the audit _____ completed before the end of the quarter.',
    options: ['is', 'be', 'was', 'being'],
    correctAnswer: 'B',
    hint: 'Câu giả định (subjunctive) sau "requested that + S + V nguyên mẫu": bắt buộc dùng (B) be.',
  },
  {
    number: 125,
    part: 5,
    prompt: 'Participants should arrive at least fifteen minutes _____ to the start of the workshop.',
    options: ['prior', 'before', 'earlier', 'ahead'],
    correctAnswer: 'A',
    hint: 'Cụm giới từ cố định "prior to" (trước khi) đi cùng "to the start".',
  },
  {
    number: 126,
    part: 5,
    prompt: 'Greenfield Foods has established a strong _____ for quality and sustainability across Europe.',
    options: ['reputation', 'reputable', 'repute', 'reputably'],
    correctAnswer: 'A',
    hint: 'Sau tính từ "strong" cần danh từ "reputation" (uy tín, danh tiếng).',
  },
  {
    number: 127,
    part: 5,
    prompt: '_____ finalizing the contract, our legal team will review every clause carefully.',
    options: ['Before', 'Until', 'Unless', 'Once'],
    correctAnswer: 'A',
    hint: 'Trước danh động từ "finalizing" trong ngữ cảnh trình tự hợp lý chọn (A) Before.',
  },
  {
    number: 128,
    part: 5,
    prompt: 'The training manual provides clear _____ for operating the automated packaging equipment.',
    options: ['instruct', 'instructions', 'instructive', 'instructor'],
    correctAnswer: 'B',
    hint: 'Sau tính từ "clear" cần danh từ số nhiều "instructions" (hướng dẫn sử dụng).',
  },
  {
    number: 129,
    part: 5,
    prompt: 'Sales in the Southeast region have increased _____ since the opening of the Da Nang store.',
    options: ['steady', 'steadiness', 'steadily', 'more steady'],
    correctAnswer: 'C',
    hint: 'Cần trạng từ bổ nghĩa cho động từ "have increased": (C) steadily (đều đặn).',
  },
  {
    number: 130,
    part: 5,
    prompt: 'Only authorized personnel are _____ to enter the server room after regular business hours.',
    options: ['permit', 'permission', 'permitted', 'permissive'],
    correctAnswer: 'C',
    hint: 'Cấu trúc bị động "are permitted to V" (được phép làm gì).',
  },
];

const PASSAGES_EXAM_1: PassageGroup[] = [
  {
    id: 'p6-131-134',
    part: 6,
    title: 'Đoạn văn quảng cáo • Global Strength Gym',
    instruction: 'Questions 131–134 refer to the following advertisement.',
    questionRange: [131, 134],
    paragraphs: [
      "With Global Strength Gym's 30-day trial period, there has never been a better time to join! Take advantage of our free pass to test out our world-class facilities at [131] of our four downtown locations.",
      'Our certified personal trainers have helped [132] 5,000 members achieve their fitness goals since we opened our first branch in 2018.',
      'Members also receive complimentary access to group yoga and cycling classes. [133]. Sign up before Friday to receive a complimentary fitness assessment and [134] personalized workout plan.',
    ],
    imageUrl: '/images/gym_ad_preview.jpg',
    imageCaption: 'Ảnh đính kèm bài đọc: global_strength_gym_ad.jpg',
    imageFileName: 'global_strength_gym_ad.jpg',
  },
  {
    id: 'p6-135-138',
    part: 6,
    title: 'Thông báo nội bộ • Nâng cấp hệ thống mạng',
    instruction: 'Questions 135–138 refer to the following internal notice.',
    questionRange: [135, 138],
    paragraphs: [
      'To: All Staff — From: IT Infrastructure Team — Subject: Scheduled Maintenance',
      'Please be advised that our corporate intranet and e-mail servers will undergo essential security upgrades this Saturday from 10:00 P.M. to 4:00 A.M. During this [135], access to shared cloud folders will be temporarily unavailable.',
      'Employees planning to work remotely over the weekend should download any [136] files prior to Saturday evening. [137]. We appreciate your cooperation as we work to [138] system reliability and data protection.',
    ],
  },
  {
    id: 'p6-139-142',
    part: 6,
    title: 'Thư điện tử • Mời hợp tác triển lãm',
    instruction: 'Questions 139–142 refer to the following e-mail.',
    questionRange: [139, 142],
    paragraphs: [
      'Dear Ms. Tran, Thank you for expressing interest in the Asia Packaging Expo. We are pleased to [139] you a prime corner booth in Hall B at the early-bird rate.',
      'The discounted registration fee will remain available [140] August 15. [141]. Once your reservation is processed, our events coordinator will send you the floor plan and exhibitor [142].',
    ],
  },
  {
    id: 'p6-143-146',
    part: 6,
    title: 'Bài viết • Mở rộng cửa hàng cà phê rang xay',
    instruction: 'Questions 143–146 refer to the following article.',
    questionRange: [143, 146],
    paragraphs: [
      'Local roaster Highland Bean announced plans to open three new cafés in Ho Chi Minh City by the end of next year. The expansion follows a [143] rise in demand for specialty single-origin coffee.',
      'Each new café will feature a minimalist workspace designed to [144] remote professionals and university students. [145]. In addition, the company intends to source 100 percent of its paper cups from [146] suppliers.',
    ],
  },
  {
    id: 'p7-147-150',
    part: 7,
    title: 'Thông báo sự kiện • Hội thảo Marketing số',
    instruction: 'Questions 147–150 refer to the following announcement.',
    questionRange: [147, 150],
    paragraphs: [
      'Summit Digital Marketing Workshop will take place on November 14 at the Grand Riverside Convention Hall. Sessions cover search analytics, content strategy, and omnichannel conversion tracking.',
      'Standard tickets are $120, while students and academic faculty receive a 30% discount with a valid ID badge. Complimentary lunch and printed session workbooks are included in the registration fee.',
    ],
  },
  {
    id: 'p7-151-155',
    part: 7,
    title: 'Thư điện tử • Điều chỉnh đơn hàng văn phòng phẩm',
    instruction: 'Questions 151–155 refer to the following e-mail.',
    questionRange: [151, 155],
    paragraphs: [
      'From: Kenji Sato <k.sato@metrooffice.jp> — To: Linh Pham <l.pham@apexvn.com>',
      'Thank you for placing order #MO-88412 for ergonomic desk chairs and monitor stands. Unfortunately, the charcoal gray chairs are currently backordered and will not ship until next Tuesday.',
      'We can either send the matte black version immediately at no extra cost, or split the shipment so that the monitor stands arrive on Friday as originally promised. Please confirm your preference by 3:00 P.M. tomorrow.',
    ],
  },
  {
    id: 'p7-156-160',
    part: 7,
    title: 'Bản ghi nhớ • Chính sách làm việc linh hoạt',
    instruction: 'Questions 156–160 refer to the following memo.',
    questionRange: [156, 160],
    paragraphs: [
      'Effective January 1, full-time employees who have completed at least six months with the company may request up to two remote workdays per week.',
      'Team leaders will coordinate staggered schedules to ensure adequate on-site coverage for client meetings and cross-department collaborations. All requests should be submitted through the HR portal.',
    ],
  },
  {
    id: 'p7-161-166',
    part: 7,
    title: 'Bài báo • Khai trương trung tâm logistics mới',
    instruction: 'Questions 161–166 refer to the following news article.',
    questionRange: [161, 166],
    paragraphs: [
      'HarborLine Logistics officially opened its automated distribution center near Cat Lai Port on Monday. The 45,000-square-meter facility utilizes robotic sorting conveyors to reduce order processing times by 38 percent.',
      'Director Hoang Le noted that the expansion created 160 new technical jobs and allows the company to guarantee same-day regional dispatch for partner retailers.',
    ],
  },
  {
    id: 'p7-167-172',
    part: 7,
    title: 'Trang web • Hướng dẫn đổi trả sản phẩm',
    instruction: 'Questions 167–172 refer to the following Web page excerpt.',
    questionRange: [167, 172],
    paragraphs: [
      'Items purchased directly from BrightHome Electronics may be returned within 30 days of delivery for a full refund, provided they remain in original packaging with all accessories included.',
      'Warranty claims for defective components are accepted up to 24 months after purchase. Customers should submit the serial number and receipt photo through our online support form.',
    ],
  },
  {
    id: 'p7-173-178',
    part: 7,
    title: 'Chuỗi tin nhắn • Phối hợp tổ chức lễ trao giải',
    instruction: 'Questions 173–178 refer to the following online chat discussion.',
    questionRange: [173, 178],
    paragraphs: [
      'Maya [09:12]: Hi everyone, the florist just confirmed delivery of the stage centerpieces for 2:00 P.M.',
      'David [09:14]: Great. Can someone verify the microphone battery packs with the AV crew? Two units crackled during yesterday’s rehearsal.',
      'Minh [09:16]: I’m heading to Auditorium A right now. I’ll test all six microphones and bring spares from the storage cabinet.',
    ],
  },
  {
    id: 'p7-179-185',
    part: 7,
    title: 'Tài liệu đôi • Lịch vận chuyển điều chỉnh (Logistics)',
    instruction: 'Questions 179–185 refer to the following shipping notice and e-mail.',
    questionRange: [179, 185],
    paragraphs: [
      'Notice — Revised Shipping Schedule: Due to scheduled customs inspection upgrades at Terminal 3, outbound container vessels originally departing on Wednesday will shift to Thursday at 08:00.',
      'All export documentation must be uploaded 24 hours earlier than standard cutoff times. Freight forwarders are advised to verify berth allocations directly with our dispatch coordinators.',
    ],
    imageUrl: '/images/office_logistics_preview.jpg',
    imageCaption: 'Ảnh đính kèm bài đọc: harborline_dispatch_office.jpg',
    imageFileName: 'harborline_dispatch_office.jpg',
  },
  {
    id: 'p7-186-192',
    part: 7,
    title: 'Tài liệu đôi • Báo cáo khảo sát khách hàng & Thư phản hồi',
    instruction: 'Questions 186–192 refer to the following survey summary and e-mail.',
    questionRange: [186, 192],
    paragraphs: [
      'Customer Satisfaction Summary (Q4): Overall ratings climbed from 4.1 to 4.6 out of 5.0. Respondents praised faster checkout speeds and clearer mobile order notifications.',
      'The most frequently requested improvement was extended weekend pickup hours at suburban branches, which management plans to pilot starting next quarter.',
    ],
  },
  {
    id: 'p7-193-200',
    part: 7,
    title: 'Tài liệu ba • Thư từ giữa Ms. Patel và Mr. Sato',
    instruction: 'Questions 193–200 refer to the following e-mail, invoice, and memo.',
    questionRange: [193, 200],
    paragraphs: [
      'From: Priya Patel <p.patel@vertexbio.com> — To: Kenji Sato <k.sato@apexlabs.jp> — Subject: Revised Conference Booth Invoice',
      'Dear Mr. Sato, I am writing regarding invoice #VB-4029 for the Tokyo Biotechnology Forum. Although we upgraded to the 18-square-meter display package last week, the invoice still reflects the smaller booth rate.',
      'Could you please issue an updated invoice before Friday so our finance team can finalize the wire transfer ahead of the payment deadline? Thank you for your prompt assistance.',
    ],
  },
];

const PART6_EXPLICIT: Record<number, RawQuestionSeed> = {
  131: {
    number: 131,
    part: 6,
    passageId: 'p6-131-134',
    prompt: 'Chọn từ phù hợp điền vào chỗ trống [131]: "...test out our world-class facilities at [131] of our four downtown locations."',
    options: ['any', 'either', 'neither', 'both'],
    correctAnswer: 'A',
    hint: 'Có 4 cơ sở (four downtown locations — nhiều hơn 2), nên không dùng either/neither/both; đáp án đúng là (A) any.',
  },
  132: {
    number: 132,
    part: 6,
    passageId: 'p6-131-134',
    prompt: 'Chọn từ phù hợp điền vào chỗ trống [132]: "...have helped [132] 5,000 members achieve their fitness goals..."',
    options: ['across', 'almost', 'over', 'until'],
    correctAnswer: 'C',
    hint: 'Cụm từ "over 5,000 members" mang nghĩa "hơn 5.000 hội viên", phù hợp với ngữ cảnh quảng cáo.',
  },
  133: {
    number: 133,
    part: 6,
    passageId: 'p6-131-134',
    prompt: 'Chọn câu phù hợp nhất điền vào chỗ trống [133] trong đoạn văn quảng cáo.',
    options: [
      'Parking is available behind the building.',
      'Schedules are updated weekly on our Web site.',
      'The annual fee has recently decreased.',
      'Please bring your own towel and water bottle.',
    ],
    correctAnswer: 'B',
    hint: 'Câu trước nói về lớp yoga và đạp xe theo nhóm, nên câu tiếp theo hợp lý nhất là thông báo lịch học được cập nhật hàng tuần trên website.',
  },
  134: {
    number: 134,
    part: 6,
    passageId: 'p6-131-134',
    prompt: 'Chọn mạo từ phù hợp điền vào chỗ trống [134]: "...and [134] personalized workout plan."',
    options: ['a', 'an', 'the', 'some'],
    correctAnswer: 'A',
    hint: 'Danh từ đếm được số ít "personalized workout plan" nhắc đến lần đầu và bắt đầu bằng phụ âm /p/ nên dùng (A) a.',
  },
};

function buildExamQuestions(examSeedOffset: number, passages: PassageGroup[]): Question[] {
  const questions: Question[] = [];

  // Part 5 (101 - 130)
  for (const raw of PART5_BASE) {
    const prompt =
      examSeedOffset === 0
        ? raw.prompt
        : raw.number === 101
          ? raw.prompt
          : `[Set ${examSeedOffset + 1}] ${raw.prompt}`;

    questions.push({
      number: raw.number,
      part: 5,
      prompt,
      options: raw.options.map((text, idx) => ({
        key: OPTION_KEYS[idx],
        text,
      })),
      correctAnswer: raw.correctAnswer,
      hint: raw.hint,
      shuffleQuestion: true,
      shuffleAnswer: true,
    });
  }

  // Part 6 (131 - 146)
  for (let n = 131; n <= 146; n++) {
    if (PART6_EXPLICIT[n]) {
      const r = PART6_EXPLICIT[n];
      questions.push({
        number: r.number,
        part: 6,
        passageId: r.passageId,
        prompt: r.prompt,
        options: r.options.map((text, idx) => ({
          key: OPTION_KEYS[idx],
          text,
        })),
        correctAnswer: r.correctAnswer,
        hint: r.hint,
        shuffleQuestion: false,
        shuffleAnswer: true,
      });
      continue;
    }

    const pGroup = passages.find(
      (p) => p.part === 6 && n >= p.questionRange[0] && n <= p.questionRange[1]
    );
    const blankMap: Record<number, { opts: [string, string, string, string]; ans: AnswerOptionKey; hint: string }> = {
      135: { opts: ['interval', 'intervally', 'intervening', 'intervals'], ans: 'A', hint: 'Sau "this" cần danh từ số ít: "interval" (khoảng thời gian bảo trì).' },
      136: { opts: ['needed', 'needing', 'needy', 'needs'], ans: 'A', hint: 'Phân từ quá khứ làm tính từ "needed files" (các tệp cần thiết).' },
      137: {
        opts: [
          'Backup copies are stored off-site.',
          'The cafeteria will remain closed on Sunday.',
          'Passwords expire every ninety days.',
          'Please contact IT if you encounter urgent login errors.',
        ],
        ans: 'D',
        hint: 'Liên kết logic với câu thông báo bảo trì hệ thống CNTT.',
      },
      138: { opts: ['enhance', 'enhancement', 'enhanced', 'enhancing'], ans: 'A', hint: 'Sau "work to" cần động từ nguyên mẫu (A) enhance.' },
      139: { opts: ['offer', 'offered', 'offering', 'offers'], ans: 'A', hint: 'Cấu trúc "pleased to + V nguyên mẫu": (A) offer.' },
      140: { opts: ['until', 'during', 'between', 'since'], ans: 'A', hint: 'Dùng "until August 15" để chỉ thời hạn kéo dài đến ngày 15/8.' },
      141: {
        opts: [
          'After that date, standard fees will apply.',
          'The keynote speaker arrives on Friday.',
          'Shipping costs vary by region.',
          'Parking vouchers are limited.',
        ],
        ans: 'A',
        hint: 'Tiếp nối trực tiếp ý "discounted registration fee will remain available".',
      },
      142: { opts: ['guidelines', 'guided', 'guide', 'guiding'], ans: 'A', hint: 'Cụm "exhibitor guidelines" (hướng dẫn dành cho đơn vị triển lãm).' },
      143: { opts: ['sharp', 'sharply', 'sharpen', 'sharpness'], ans: 'A', hint: 'Trước danh từ "rise" cần tính từ "sharp" (tăng mạnh).' },
      144: { opts: ['accommodate', 'accommodation', 'accommodating', 'accommodates'], ans: 'A', hint: 'Sau "designed to" cần động từ nguyên mẫu (A) accommodate.' },
      145: {
        opts: [
          'Each branch will also host weekend tasting events.',
          'The warehouse closed for renovations.',
          'Menu prices will double next month.',
          'Delivery is restricted to downtown.',
        ],
        ans: 'A',
        hint: 'Bổ sung thông tin tích cực về các cửa hàng cà phê mới.',
      },
      146: { opts: ['certified', 'certify', 'certificate', 'certification'], ans: 'A', hint: 'Tính từ quá khứ "certified suppliers" (nhà cung cấp đạt chứng nhận).' },
    };

    const meta = blankMap[n];
    questions.push({
      number: n,
      part: 6,
      passageId: pGroup?.id,
      prompt: `Chọn phương án phù hợp nhất điền vào vị trí [${n}] trong bài đọc.`,
      options: meta.opts.map((text, idx) => ({ key: OPTION_KEYS[idx], text })),
      correctAnswer: meta.ans,
      hint: meta.hint,
      shuffleQuestion: false,
      shuffleAnswer: true,
    });
  }

  // Part 7 (147 - 200)
  for (let n = 147; n <= 200; n++) {
    const pGroup = passages.find(
      (p) => p.part === 7 && n >= p.questionRange[0] && n <= p.questionRange[1]
    );

    if (n === 184) {
      questions.push({
        number: 184,
        part: 7,
        passageId: 'p7-179-185',
        prompt: 'What is implied about the revised shipping schedule?',
        options: [
          { key: 'A', text: 'Export files must be submitted earlier than usual.' },
          { key: 'B', text: 'All deliveries will depart on Wednesday morning.' },
          { key: 'C', text: 'Terminal 3 is permanently closed for repairs.' },
          { key: 'D', text: 'Ocean freight charges have doubled this month.' },
        ],
        correctAnswer: 'A',
        hint: 'Đoạn văn nêu rõ "All export documentation must be uploaded 24 hours earlier than standard cutoff times", vì vậy đáp án đúng là (A).',
        shuffleQuestion: false,
        shuffleAnswer: true,
      });
      continue;
    }

    if (n === 196) {
      questions.push({
        number: 196,
        part: 7,
        passageId: 'p7-193-200',
        prompt: 'According to the e-mail, why did Ms. Patel contact Mr. Sato?',
        options: [
          { key: 'A', text: 'To request a revised invoice amount' },
          { key: 'B', text: 'To cancel her booth reservation' },
          { key: 'C', text: 'To ask for travel directions to Tokyo' },
          { key: 'D', text: 'To reschedule a keynote presentation' },
        ],
        correctAnswer: 'A',
        hint: 'Ms. Patel viết "Could you please issue an updated invoice before Friday..." do hóa đơn vẫn hiển thị mức giá gian hàng cũ.',
        shuffleQuestion: false,
        shuffleAnswer: true,
      });
      continue;
    }

    const cycle = (n - 147) % 4;
    const promptTemplates = [
      'What is the main purpose of the passage?',
      'According to the document, what detail is confirmed?',
      'Who is most likely intended to read this information?',
      'What is suggested should happen next?',
    ];
    const optSets: [string, string, string, string][] = [
      [
        'To announce an operational update and schedule',
        'To advertise a discontinued retail item',
        'To terminate a vendor partnership',
        'To collect employee attendance records',
      ],
      [
        'Advance confirmation is required prior to the deadline',
        'All fees are waived permanently for all members',
        'Regional offices will close every Monday',
        'Only cash payments are accepted on site',
      ],
      [
        'Registered clients, partners, and staff members',
        'Freelance building contractors',
        'Local public transit operators',
        'Retired former board executives',
      ],
      [
        'Review the listed details and confirm via the portal',
        'Discard the prior documentation immediately',
        'Wait until next fiscal year to reply',
        'Visit the headquarters without an appointment',
      ],
    ];
    const ansCycle: AnswerOptionKey[] = ['A', 'A', 'A', 'A'];

    questions.push({
      number: n,
      part: 7,
      passageId: pGroup?.id,
      prompt: promptTemplates[cycle],
      options: optSets[cycle].map((text, idx) => ({
        key: OPTION_KEYS[idx],
        text,
      })),
      correctAnswer: ansCycle[cycle],
      hint: `Dựa trực tiếp vào thông tin trong đoạn văn "${pGroup?.title ?? 'bài đọc'}" để suy luận đáp án (A).`,
      shuffleQuestion: false,
      shuffleAnswer: true,
    });
  }

  return questions;
}

export const INITIAL_EXAMS: Exam[] = [
  {
    id: 'toeic-01',
    title: 'Đề thi TOEIC Reading số 01',
    code: 'ENG-R01',
    updatedAt: '20/12/2026',
    durationMinutes: 75,
    totalQuestions: 100,
    shuffleQuestions: true,
    shuffleAnswers: true,
    status: 'published',
    attemptsCount: 142,
    averageScore: 71.5,
    passRate: 78.4,
    passages: PASSAGES_EXAM_1,
    questions: buildExamQuestions(0, PASSAGES_EXAM_1),
    analytics: {
      examId: 'toeic-01',
      sessionLabel: 'Ca thi sáng 20/12/2026',
      totalAttempts: 142,
      averageScore: 71.5,
      highestScore: 96,
      onTimeRate: 94,
      onTimeCount: 133,
      avgSkipped: 3.2,
      distribution: [
        { range: '0–40', count: 6, highlight: 'default' },
        { range: '41–55', count: 19, highlight: 'default' },
        { range: '56–70', count: 42, highlight: 'interactive' },
        { range: '71–85', count: 51, highlight: 'primary' },
        { range: '86–100', count: 24, highlight: 'success' },
      ],
      partBreakdown: [
        { part: 5, totalQuestions: 30, correctPct: 81, wrongPct: 17, skippedPct: 2 },
        { part: 6, totalQuestions: 16, correctPct: 74, wrongPct: 22, skippedPct: 4 },
        { part: 7, totalQuestions: 54, correctPct: 65, wrongPct: 27, skippedPct: 8 },
      ],
      topMissed: [
        {
          rank: 1,
          questionNumber: 184,
          part: 7,
          excerpt: 'What is implied about the revised shipping schedule?',
          wrongCount: 118,
          totalAttempts: 142,
          wrongRate: 83.1,
          mostCommonWrong: 'C',
        },
        {
          rank: 2,
          questionNumber: 131,
          part: 6,
          excerpt: '...test out our world-class facilities at [131] of our four...',
          wrongCount: 104,
          totalAttempts: 142,
          wrongRate: 73.2,
          mostCommonWrong: 'B',
        },
        {
          rank: 3,
          questionNumber: 196,
          part: 7,
          excerpt: 'According to the e-mail, why did Ms. Patel contact Mr. Sato?',
          wrongCount: 95,
          totalAttempts: 142,
          wrongRate: 66.9,
          mostCommonWrong: 'D',
        },
        {
          rank: 4,
          questionNumber: 124,
          part: 5,
          excerpt: 'The regional manager requested that the audit _____ completed...',
          wrongCount: 88,
          totalAttempts: 142,
          wrongRate: 62.0,
          mostCommonWrong: 'A',
        },
        {
          rank: 5,
          questionNumber: 132,
          part: 6,
          excerpt: 'Our certified personal trainers have helped [132] 5,000 members...',
          wrongCount: 79,
          totalAttempts: 142,
          wrongRate: 55.6,
          mostCommonWrong: 'B',
        },
      ],
    },
  },
  {
    id: 'toeic-02',
    title: 'Đề thi TOEIC Reading số 02',
    code: 'ENG-R02',
    updatedAt: '18/12/2026',
    durationMinutes: 75,
    totalQuestions: 100,
    shuffleQuestions: true,
    shuffleAnswers: true,
    status: 'published',
    attemptsCount: 114,
    averageScore: 73.2,
    passRate: 81.6,
    passages: PASSAGES_EXAM_1,
    questions: buildExamQuestions(1, PASSAGES_EXAM_1),
    analytics: {
      examId: 'toeic-02',
      sessionLabel: 'Ca thi chiều 18/12/2026',
      totalAttempts: 114,
      averageScore: 73.2,
      highestScore: 98,
      onTimeRate: 96,
      onTimeCount: 109,
      avgSkipped: 2.4,
      distribution: [
        { range: '0–40', count: 4, highlight: 'default' },
        { range: '41–55', count: 14, highlight: 'default' },
        { range: '56–70', count: 31, highlight: 'interactive' },
        { range: '71–85', count: 43, highlight: 'primary' },
        { range: '86–100', count: 22, highlight: 'success' },
      ],
      partBreakdown: [
        { part: 5, totalQuestions: 30, correctPct: 84, wrongPct: 14, skippedPct: 2 },
        { part: 6, totalQuestions: 16, correctPct: 76, wrongPct: 20, skippedPct: 4 },
        { part: 7, totalQuestions: 54, correctPct: 68, wrongPct: 25, skippedPct: 7 },
      ],
      topMissed: [
        {
          rank: 1,
          questionNumber: 196,
          part: 7,
          excerpt: 'According to the e-mail, why did Ms. Patel contact Mr. Sato?',
          wrongCount: 84,
          totalAttempts: 114,
          wrongRate: 73.7,
          mostCommonWrong: 'B',
        },
        {
          rank: 2,
          questionNumber: 124,
          part: 5,
          excerpt: 'The regional manager requested that the audit _____ completed...',
          wrongCount: 72,
          totalAttempts: 114,
          wrongRate: 63.2,
          mostCommonWrong: 'A',
        },
        {
          rank: 3,
          questionNumber: 133,
          part: 6,
          excerpt: 'Members also receive complimentary access to group yoga...',
          wrongCount: 66,
          totalAttempts: 114,
          wrongRate: 57.9,
          mostCommonWrong: 'D',
        },
        {
          rank: 4,
          questionNumber: 184,
          part: 7,
          excerpt: 'What is implied about the revised shipping schedule?',
          wrongCount: 63,
          totalAttempts: 114,
          wrongRate: 55.3,
          mostCommonWrong: 'C',
        },
      ],
    },
  },
  {
    id: 'toeic-03',
    title: 'Đề thi TOEIC Reading số 03',
    code: 'ENG-R03',
    updatedAt: '15/12/2026',
    durationMinutes: 75,
    totalQuestions: 100,
    shuffleQuestions: false,
    shuffleAnswers: true,
    status: 'draft',
    attemptsCount: 0,
    averageScore: 0,
    passRate: 0,
    passages: PASSAGES_EXAM_1,
    questions: buildExamQuestions(2, PASSAGES_EXAM_1),
    analytics: {
      examId: 'toeic-03',
      sessionLabel: 'Chưa mở ca thi',
      totalAttempts: 0,
      averageScore: 0,
      highestScore: 0,
      onTimeRate: 0,
      onTimeCount: 0,
      avgSkipped: 0,
      distribution: [
        { range: '0–40', count: 0, highlight: 'default' },
        { range: '41–55', count: 0, highlight: 'default' },
        { range: '56–70', count: 0, highlight: 'interactive' },
        { range: '71–85', count: 0, highlight: 'primary' },
        { range: '86–100', count: 0, highlight: 'success' },
      ],
      partBreakdown: [
        { part: 5, totalQuestions: 30, correctPct: 0, wrongPct: 0, skippedPct: 100 },
        { part: 6, totalQuestions: 16, correctPct: 0, wrongPct: 0, skippedPct: 100 },
        { part: 7, totalQuestions: 54, correctPct: 0, wrongPct: 0, skippedPct: 100 },
      ],
      topMissed: [],
    },
  },
  {
    id: 'toeic-04',
    title: 'Đề thi TOEIC Reading số 04',
    code: 'ENG-R04',
    updatedAt: '11/12/2026',
    durationMinutes: 75,
    totalQuestions: 100,
    shuffleQuestions: true,
    shuffleAnswers: true,
    status: 'published',
    attemptsCount: 92,
    averageScore: 69.8,
    passRate: 73.9,
    passages: PASSAGES_EXAM_1,
    questions: buildExamQuestions(3, PASSAGES_EXAM_1),
    analytics: {
      examId: 'toeic-04',
      sessionLabel: 'Ca thi tối 11/12/2026',
      totalAttempts: 92,
      averageScore: 69.8,
      highestScore: 93,
      onTimeRate: 91,
      onTimeCount: 84,
      avgSkipped: 4.1,
      distribution: [
        { range: '0–40', count: 5, highlight: 'default' },
        { range: '41–55', count: 16, highlight: 'default' },
        { range: '56–70', count: 29, highlight: 'interactive' },
        { range: '71–85', count: 28, highlight: 'primary' },
        { range: '86–100', count: 14, highlight: 'success' },
      ],
      partBreakdown: [
        { part: 5, totalQuestions: 30, correctPct: 79, wrongPct: 18, skippedPct: 3 },
        { part: 6, totalQuestions: 16, correctPct: 71, wrongPct: 24, skippedPct: 5 },
        { part: 7, totalQuestions: 54, correctPct: 62, wrongPct: 29, skippedPct: 9 },
      ],
      topMissed: [
        {
          rank: 1,
          questionNumber: 131,
          part: 6,
          excerpt: '...test out our world-class facilities at [131] of our four...',
          wrongCount: 70,
          totalAttempts: 92,
          wrongRate: 76.1,
          mostCommonWrong: 'B',
        },
        {
          rank: 2,
          questionNumber: 184,
          part: 7,
          excerpt: 'What is implied about the revised shipping schedule?',
          wrongCount: 64,
          totalAttempts: 92,
          wrongRate: 69.6,
          mostCommonWrong: 'C',
        },
        {
          rank: 3,
          questionNumber: 117,
          part: 5,
          excerpt: 'Neither the branch manager _____ the assistant director...',
          wrongCount: 53,
          totalAttempts: 92,
          wrongRate: 57.6,
          mostCommonWrong: 'A',
        },
      ],
    },
  },
];

// Build a deterministic completed attempt matching Mobile 1 & Mobile 5 (78/100 correct, 17 wrong, 5 skipped)
function buildSampleAnswers(): Record<number, AnswerOptionKey> {
  const answers: Record<number, AnswerOptionKey> = {};
  const baseQuestions = INITIAL_EXAMS[0].questions;

  const wrongSet = new Set([
    104, 112, 117, 124, // 4 wrong in Part 5 => 26/30 correct
    132, 137, 141, // 3 wrong in Part 6 => 13/16 correct
    152, 158, 162, 168, 174, 179, 184, 188, 193, 196, // 10 wrong in Part 7 => 39/54 with 5 skipped
  ]);
  const skippedSet = new Set([195, 197, 198, 199, 200]);

  for (const q of baseQuestions) {
    if (skippedSet.has(q.number)) continue;
    if (q.number === 132) {
      answers[q.number] = 'B'; // exact match to Mobile 5 ("(B) almost" vs "(C) over")
    } else if (wrongSet.has(q.number)) {
      const nextWrong = OPTION_KEYS.find((k) => k !== q.correctAnswer) ?? 'B';
      answers[q.number] = nextWrong;
    } else {
      answers[q.number] = q.correctAnswer;
    }
  }
  return answers;
}

export const INITIAL_ATTEMPTS: ExamAttempt[] = [
  {
    id: 'attempt-sample-00',
    examId: 'toeic-01',
    examTitle: 'Đề thi TOEIC Reading số 00',
    studentName: 'Nguyễn Thảo Vy',
    studentId: '2386400700',
    submittedAt: '19/12/2026 • 15:42',
    durationSeconds: 68 * 60 + 12,
    answers: buildSampleAnswers(),
    totalQuestions: 100,
    correctCount: 78,
    wrongCount: 17,
    skippedCount: 5,
    partStats: [
      { part: 5, correct: 26, total: 30 },
      { part: 6, correct: 13, total: 16 },
      { part: 7, correct: 39, total: 54 },
    ],
  },
];

export const STUDENT_PROFILE = {
  fullName: 'Nguyễn Thảo Vy',
  studentId: '2386400700',
  className: 'NNA-K23A',
  faculty: 'Khoa Ngoại ngữ • ĐH Quốc gia',
  semester: 'Học kỳ 1 • 2026–2027',
};

export const LECTURER_PROFILE = {
  fullName: 'TS. Nguyễn Minh Tuấn',
  role: 'Giảng viên bộ môn',
  faculty: 'Khoa Ngoại ngữ • ĐH Quốc gia',
  semester: 'Học kỳ 1 • 2026–2027',
  avatarUrl: '/images/lecturer_avatar.jpg',
};
