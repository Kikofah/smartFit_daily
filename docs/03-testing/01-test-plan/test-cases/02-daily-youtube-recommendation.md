# Test Cases — Epic 2: Daily YouTube Recommendation

เอกสารนี้แจกแจง Test Case แบบ step-by-step ของ Feature ID **REC-1, REC-2, REC-3, REC-4** (Epic:
Daily YouTube Recommendation) โดยยึด [acceptance-criteria.md](../../../01-requirements/acceptance-criteria.md#epic-2-daily-youtube-recommendation)
เป็น upstream — ทุก AC scenario ของทั้ง 4 feature มี test case ครอบคลุมอย่างน้อย 1 รายการ บาง AC มีมากกว่า
1 test case เพื่อ cover test-data variation ที่มีความหมาย (ระบุไว้ในคอลัมน์ References ของแต่ละเคส)

ต้นทาง: [acceptance-criteria.md](../../../01-requirements/acceptance-criteria.md) ·
[backlog.md](../../../01-requirements/backlog.md) ·
[user-journeys.md](../../../02-design/01-prototypes/user-journeys.md) ·
[01-spec/20260823-02-daily-youtube-recommendation.md](../../../01-requirements/01-spec/20260823-02-daily-youtube-recommendation.md) ·
Test Plan: [test-plan.md](../test-plan.md) · Prototype: [prototype v1](../../../02-design/01-prototypes/v1/README.md)

รูปแบบ ID: `TC-{FeatureID}-{เลข 3 หลัก}` เช่น `TC-REC-1-001`

> **หมายเหตุขอบเขต**: `01-spec/20260823-02-daily-youtube-recommendation.md` และ
> `acceptance-criteria.md` ทิ้งช่องว่างไว้ 2 จุดที่ยังไม่ถูกนิยามพฤติกรรม (ไม่ใช่แค่ยังไม่ตัดสินใจค่า) จึงไม่มี
> test case ในไฟล์นี้ครอบคลุมจุดเหล่านั้น — ดูรายละเอียดที่ท้ายไฟล์ [ยังไม่มี test case ครอบคลุม](#ยังไม่มี-test-case-ครอบคลุม-gap-จาก-upstream)

---

## สารบัญ

- [REC-1 — แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน](#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน)
- [REC-2 — คำนวณแคลอรี่เผาผลาญจริง (สูตร MET)](#rec-2--คำนวณแคลอรี่เผาผลาญจริง-สูตร-met)
- [REC-3 — เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม](#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม)
- [REC-4 — วอร์มอัพ–คูลดาวน์อัตโนมัติ](#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ)
- [ยังไม่มี test case ครอบคลุม (gap จาก upstream)](#ยังไม่มี-test-case-ครอบคลุม-gap-จาก-upstream)
- [สรุปจำนวน Test Case ต่อ Feature](#สรุปจำนวน-test-case-ต่อ-feature)

---

## REC-1 — แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน

Backlog: [REC-1](../../../01-requirements/backlog.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน) ·
User Journey: [REC-1](../../../02-design/01-prototypes/user-journeys.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04) ·
Prototype: [05-daily-dashboard.html](../../../02-design/01-prototypes/v1/05-daily-dashboard.html)

### TC-REC-1-001 — เห็นวิดีโอแนะนำตรงเป้าแคลอรี่ กรองด้วย "ไม่มีอุปกรณ์"

- **Pre-condition**: ผู้ใช้ผ่าน onboarding แล้ว มีเป้าหมายแคลอรี่รายวัน = 240 kcal (จาก ONB-3) และโปรไฟล์
  อุปกรณ์ = "ไม่มีอุปกรณ์" (จาก ONB-2) วันนี้ไม่ใช่ Cheat Day/Rest Day คลังวิดีโอมี 3 รายการ:
  (a) "คาร์ดิโอเผาผลาญเบา ๆ 25 นาที" ประเภทคาร์ดิโอ, bodyweight, ≈210 kcal;
  (b) "เวทเทรนนิ่งทั้งตัว 30 นาที" ประเภทเวทเทรนนิ่ง, ต้องใช้ดัมเบล, ≈230 kcal;
  (c) "HIIT เผาผลาญไว 20 นาที" ประเภท HIIT, bodyweight, ≈240 kcal
- **Test Steps**:
  1. เปิดหน้า Daily Dashboard
  2. สังเกตวิดีโอที่ระบบแนะนำ
- **Expected Result**: ระบบดึงเป้าหมาย 240 kcal กรองคลังวิดีโอด้วยอุปกรณ์ "ไม่มีอุปกรณ์" ตัดวิดีโอ (b) ออก
  (ต้องใช้ดัมเบล) เหลือ (a) 210 kcal และ (c) 240 kcal แล้วจับคู่วิดีโอที่ใกล้เคียงเป้าหมายที่สุด คือ (c)
  "HIIT เผาผลาญไว 20 นาที" (240 kcal ตรงเป้าพอดี) ระบบแสดงวิดีโอ (c) เป็นวิดีโอแนะนำอย่างน้อย 1 รายการ
- **Test Data**: เป้าหมาย 240 kcal, อุปกรณ์ = ไม่มีอุปกรณ์, ไม่ใช่ Cheat/Rest Day, คลังวิดีโอ 3 รายการตามข้างต้น
- **References**: REQ-04, AC-REC-1-01, [user-journeys.md#rec-1](../../../02-design/01-prototypes/user-journeys.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04)

### TC-REC-1-002 — เห็นวิดีโอแนะนำตรงเป้าแคลอรี่ กรองด้วย "ดัมเบล" (variation ของ AC-REC-1-01: อุปกรณ์ต่างกัน)

- **Pre-condition**: ผู้ใช้ผ่าน onboarding แล้ว มีเป้าหมายแคลอรี่รายวัน = 230 kcal และโปรไฟล์อุปกรณ์ = "ดัมเบล"
  วันนี้ไม่ใช่ Cheat Day/Rest Day คลังวิดีโอชุดเดียวกับ TC-REC-1-001 ((a) คาร์ดิโอ bodyweight 210 kcal,
  (b) เวทเทรนนิ่ง ต้องใช้ดัมเบล 230 kcal, (c) HIIT bodyweight 240 kcal) — ผู้ใช้ที่มีดัมเบลยังเล่นวิดีโอ
  bodyweight ได้ตามปกติ จึงกรองผ่านทั้ง 3 รายการ
- **Test Steps**:
  1. เปิดหน้า Daily Dashboard
  2. สังเกตวิดีโอที่ระบบแนะนำ
- **Expected Result**: ระบบกรองด้วยอุปกรณ์ "ดัมเบล" ผ่านทั้ง 3 รายการ (a/b/c) แล้วจับคู่วิดีโอที่ใกล้เคียง
  เป้าหมาย 230 kcal ที่สุด คือ (b) "เวทเทรนนิ่งทั้งตัว 30 นาที" (230 kcal ตรงเป้าพอดี) ระบบแสดงวิดีโอ (b)
  เป็นวิดีโอแนะนำ
- **Test Data**: เป้าหมาย 230 kcal, อุปกรณ์ = ดัมเบล, ไม่ใช่ Cheat/Rest Day, คลังวิดีโอ 3 รายการเดียวกับ
  TC-REC-1-001
- **References**: REQ-04, AC-REC-1-01 (variation: อุปกรณ์และเป้าหมายต่างจาก TC-REC-1-001),
  [user-journeys.md#rec-1](../../../02-design/01-prototypes/user-journeys.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04)

### TC-REC-1-003 — ไม่มีวิดีโอที่ใช้งานได้เลยหลังค้นหาหนึ่งรอบ ระบบแจ้งไม่พบวิดีโอที่ตรงกัน (ไม่มีการขยายเกณฑ์/ค้นซ้ำ)

> **แก้ไข 2026-08-31 (factual correction)**: test case นี้เดิมทดสอบพฤติกรรม "ระบบขยายเกณฑ์การค้นหา" ซึ่ง
> ไม่มีอยู่จริงใน implementation ที่ ship แล้ว (audit เทียบกับ `apps/web/server/services/youtube.ts` +
> `videoRecommender.ts` commit `b463436`) — เขียนใหม่ให้ตรงกับพฤติกรรมจริง: ค้นหา YouTube **ครั้งเดียว**
> (single-pass) แล้วให้ error ทันทีเมื่อไม่เหลือ candidate ที่ใช้งานได้เลย ไม่มีการขยายเกณฑ์/ค้นซ้ำใด ๆ
> (ดู [detailed-design/02-daily-youtube-recommendation.md § REC-1 อัลกอริทึม](../../../02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md#อัลกอริทึม--ค้นหาวิดีโอครั้งเดียว--จับคู่ด้วย-ai-single-pass-ไม่มี-tolerance-ตัวเลข))

- **Pre-condition**: เป้าหมายแคลอรี่ที่เหลือของวันนี้ = 500 kcal, อุปกรณ์ = "ไม่มีอุปกรณ์" วันนี้ไม่ใช่
  Cheat/Rest Day ระบบค้นหา YouTube (`search.list`, `videoDuration=medium`, `safeSearch=strict`, สูงสุด 15
  candidate) ได้ผลลัพธ์ดิบ 3 รายการ แต่ทั้ง 3 รายการถูกเจ้าของวิดีโอปิดการฝัง (`embeddable: false`) ทั้งหมด
  เมื่อตรวจสอบผ่าน `videos.list`
- **Test Steps**:
  1. เปิดหน้า Daily Dashboard (เรียก `GET /workouts/today/recommendation`)
  2. สังเกตพฤติกรรมของระบบหลังกรอง candidate ที่ embed ไม่ได้ออกจนไม่เหลือรายการใดเลย
  3. ตรวจสอบว่าระบบมีการเรียกค้นหา YouTube ซ้ำเป็นรอบที่สอง หรือขยายเกณฑ์การค้นหาแต่อย่างใดหรือไม่
- **Expected Result**: ระบบค้นหา YouTube **เพียงครั้งเดียว** ได้ candidate ดิบ 3 รายการ กรอง candidate ที่
  embed ไม่ได้ออกทั้งหมด เหลือ candidate ที่ใช้งานได้ **0 รายการ** จึงคืน `409 Conflict` ("ไม่พบวิดีโอที่
  ใช้ได้") ให้ผู้ใช้ทันที — **ไม่มี**การเรียกค้นหา YouTube ซ้ำเป็นรอบที่สอง และ**ไม่มี**การขยายเกณฑ์การค้นหา
  (เช่น เปลี่ยน `videoDuration`, เปลี่ยนคำค้นหา) ใด ๆ ทั้งสิ้น
- **Test Data**: เป้าหมาย 500 kcal, อุปกรณ์ = ไม่มีอุปกรณ์, ผลค้นหา YouTube ดิบ = 3 รายการ, `embeddable =
  false` ทั้ง 3 รายการ → candidate ที่ใช้งานได้หลังกรอง = 0 รายการ
- **References**: REQ-04, AC-REC-1-02 (แก้ไข 2026-08-31),
  [detailed-design/02-daily-youtube-recommendation.md § REC-1](../../../02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04),
  [api-spec.md §4 ข้อ 1](../../../02-design/02-technical/api-spec.md) (resolved 2026-08-31),
  [user-journeys.md#rec-1](../../../02-design/01-prototypes/user-journeys.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04)

### TC-REC-1-004 — วันนี้เป็น Cheat Day ไม่แนะนำวิดีโอ

- **Pre-condition**: ผู้ใช้เปิดหน้า Daily Dashboard วันนี้ถูกตั้งเป็น Cheat Day ผ่าน PLN-2
- **Test Steps**:
  1. เปิดหน้า Daily Dashboard ในวันที่ถูกตั้งเป็น Cheat Day
  2. สังเกตพื้นที่ที่ปกติแสดงวิดีโอแนะนำ
- **Expected Result**: ระบบไม่แนะนำวิดีโอสำหรับวันนี้เลย (ข้ามขั้นตอน REC-1 ทั้งหมด) แสดง panel
  "ครบเป้าหมายวันนี้แล้ว (Cheat/Rest Day)" แทนที่การ์ดวิดีโอ ตามที่ prototype
  `05-daily-dashboard.html` แสดงในโหมด Cheat Day
- **Test Data**: สถานะวันนี้ = Cheat Day (ตั้งผ่าน PLN-2)
- **References**: REQ-04, AC-REC-1-03, [user-journeys.md#rec-1](../../../02-design/01-prototypes/user-journeys.md#rec-1--แนะนำวิดีโอตรงเป้าแคลอรี่รายวัน-req-04)

### TC-REC-1-005 — ระบบเลือกวิดีโอที่ดีที่สุดด้วย AI แบบ best-effort แม้ไม่มีตัวใดตรงเป๊ะ 100% (ใหม่ 2026-08-31)

- **Pre-condition**: เป้าหมายแคลอรี่ที่เหลือของวันนี้ = 500 kcal, อุปกรณ์ = "ไม่มีอุปกรณ์" วันนี้ไม่ใช่
  Cheat/Rest Day การค้นหา YouTube ครั้งเดียวคืน candidate ที่ embed ได้ 2 รายการ: (a) "คาร์ดิโอเผาผลาญเบา ๆ
  25 นาที" (bodyweight, ประมาณ 210 kcal) และ (c) "HIIT เผาผลาญไว 20 นาที" (bodyweight, ประมาณ 240 kcal) —
  ไม่มีรายการใดตรงกับ 500 kcal เป๊ะ
- **Test Steps**:
  1. เปิดหน้า Daily Dashboard
  2. สังเกตวิดีโอที่ระบบแนะนำ พร้อมความเข้มข้น/แคลอรี่โดยประมาณที่แสดง
- **Expected Result**: ระบบส่ง candidate ทั้ง 2 รายการเข้าสู่ขั้นตอนจับคู่ด้วย AI ครั้งเดียว (Claude `claude-haiku-5-5`) พร้อม
  บริบทอุปกรณ์ "ไม่มีอุปกรณ์" และเป้าหมายที่เหลือ 500 kcal โดยประเมินจากชื่อ/คำอธิบาย/ระยะเวลาของวิดีโอเท่านั้น
  (ไม่มี view/like count ให้ใช้) แล้วเลือก candidate **หนึ่งรายการ**ที่ดีที่สุดแบบ best-effort — เช่น (c)
  "HIIT เผาผลาญไว 20 นาที" (240 kcal ใกล้เคียง 500 kcal ที่สุดในบรรดา candidate ที่มี แม้ไม่ตรงเป๊ะ) พร้อม
  ประเภทกิจกรรม ความเข้มข้น และแคลอรี่โดยประมาณที่ AI ประเมินได้ แสดงเป็นวิดีโอแนะนำ — ระบบ**ไม่ปฏิเสธ**หรือ
  คืน error เพียงเพราะไม่มี candidate ใดตรงเป๊ะ 100% กับเป้าหมาย
- **Test Data**: เป้าหมาย 500 kcal, อุปกรณ์ = ไม่มีอุปกรณ์, candidate ที่ใช้งานได้ = 2 รายการ (≈210 kcal,
  ≈240 kcal) → คาดว่า AI เลือก (c) ≈240 kcal เป็นวิดีโอที่เหมาะสมที่สุด
- **References**: REQ-04, AC-REC-1-04,
  [detailed-design/02-daily-youtube-recommendation.md § REC-1 อัลกอริทึม ข้อ 4](../../../02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md#อัลกอริทึม--ค้นหาวิดีโอครั้งเดียว--จับคู่ด้วย-ai-single-pass-ไม่มี-tolerance-ตัวเลข) —
  ยืนยันจากโค้ดจริง `apps/web/server/services/videoRecommender.ts` (`pickBestVideo`), ไม่มีลิงก์
  user-journeys.md โดยตรงเพราะเป็นรายละเอียดกลไกจับคู่ระดับ implementation ที่ journey ไม่ได้ลงราย ละเอียด
  ระดับนี้ (ดูหมายเหตุใต้ AC-REC-1-04 ใน acceptance-criteria.md)

---

## REC-2 — คำนวณแคลอรี่เผาผลาญจริง (สูตร MET)

Backlog: [REC-2](../../../01-requirements/backlog.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-สูตร-met) ·
User Journey: [REC-2](../../../02-design/01-prototypes/user-journeys.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-req-05) ·
Prototype: [07-workout-result.html](../../../02-design/01-prototypes/v1/07-workout-result.html)

> ค่า MET ที่ใช้ในทุก test case ด้านล่างเป็นค่าตัวอย่างที่ผู้เขียน test case เลือกใช้เอง (อิงค่าทั่วไปจาก
> compendium MET มาตรฐาน) เนื่องจาก `01-spec/` และ `user-journeys.md` ยืนยันแค่ว่ามี MET lookup table
> ตามประเภท × ความเข้มข้น แต่ไม่ได้ระบุตัวเลขจริงในตาราง — ดูหมายเหตุ "test-data ที่ไม่ได้ระบุชัดจาก upstream"
> ท้ายไฟล์

### TC-REC-2-001 — คำนวณแคลอรี่เผาผลาญจริงด้วยสูตร MET (คาร์ดิโอ ความเข้มข้นปานกลาง)

- **Pre-condition**: ผู้ใช้กำลังเล่นวิดีโอออกกำลังกายประเภท "คาร์ดิโอ" ความเข้มข้น "ปานกลาง" (MET = 6.0 ตาม
  MET lookup table) น้ำหนักตัวในโปรไฟล์ = 70 kg ไม่มีข้อมูลจาก wearable เชื่อมต่ออยู่
- **Test Steps**:
  1. ผู้ใช้เล่นวิดีโอจนจบ ใช้เวลาทำจริง 30 นาที
  2. ผู้ใช้กด "จบวิดีโอ" / วิดีโอจบอัตโนมัติ
- **Expected Result**: ระบบอ่านเวลาที่ทำจริง (30 นาที = 0.5 ชม.) ค้นหา MET จากตาราง (คาร์ดิโอ × ปานกลาง =
  6.0) แล้วคำนวณ kcal = MET × น้ำหนักตัว(kg) × เวลา(ชม.) = 6.0 × 70 × 0.5 = **210 kcal** และบันทึกเป็น
  แคลอรี่ที่เผาผลาญของเซสชันนี้ (ไม่ใช้ wearable เพราะไม่มีข้อมูลเชื่อมต่อ)
- **Test Data**: น้ำหนักตัว 70 kg, MET 6.0 (คาร์ดิโอ ความเข้มข้นปานกลาง), เวลาที่ทำจริง 30 นาที (0.5 ชม.) →
  ผลลัพธ์คาดหวัง 210 kcal
- **References**: REQ-05, AC-REC-2-01, [user-journeys.md#rec-2](../../../02-design/01-prototypes/user-journeys.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-req-05)

### TC-REC-2-002 — คำนวณแคลอรี่เผาผลาญจริงด้วยสูตร MET (HIIT ความเข้มข้นสูง — variation ของ AC-REC-2-01: ประเภท/ความเข้มข้น/น้ำหนักต่างกัน)

- **Pre-condition**: ผู้ใช้กำลังเล่นวิดีโอออกกำลังกายประเภท "HIIT" ความเข้มข้น "สูง" (MET = 10.0 ตาม MET
  lookup table) น้ำหนักตัวในโปรไฟล์ = 60 kg ไม่มีข้อมูลจาก wearable เชื่อมต่ออยู่
- **Test Steps**:
  1. ผู้ใช้เล่นวิดีโอจนจบ ใช้เวลาทำจริง 20 นาที
  2. ผู้ใช้กด "จบวิดีโอ" / วิดีโอจบอัตโนมัติ
- **Expected Result**: ระบบอ่านเวลาที่ทำจริง (20 นาที = 1/3 ชม.) ค้นหา MET จากตาราง (HIIT × สูง = 10.0)
  แล้วคำนวณ kcal = 10.0 × 60 × (1/3) = **200 kcal** และบันทึกเป็นแคลอรี่ที่เผาผลาญของเซสชันนี้ (ยืนยันว่า
  ตาราง MET แยกค่าตามประเภท × ความเข้มข้นจริง ไม่ใช่ค่าคงที่เดียว)
- **Test Data**: น้ำหนักตัว 60 kg, MET 10.0 (HIIT ความเข้มข้นสูง), เวลาที่ทำจริง 20 นาที (1/3 ชม.) →
  ผลลัพธ์คาดหวัง 200 kcal
- **References**: REQ-05, AC-REC-2-01 (variation: ประเภทกิจกรรม/ความเข้มข้น/น้ำหนักตัวต่างจาก TC-REC-2-001
  เพื่อยืนยัน MET lookup table), [user-journeys.md#rec-2](../../../02-design/01-prototypes/user-journeys.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-req-05)

### TC-REC-2-003 — หยุดวิดีโอกลางคัน คำนวณตามเวลาที่ทำจริงเท่านั้น

- **Pre-condition**: ผู้ใช้กำลังเล่นวิดีโอ "เวทเทรนนิ่งทั้งตัว" ความยาวเต็ม 45 นาที ความเข้มข้น "ปานกลาง"
  (MET = 5.0) น้ำหนักตัว 75 kg ไม่มีข้อมูล wearable
- **Test Steps**:
  1. ผู้ใช้เล่นวิดีโอไปได้ 24 นาที
  2. ผู้ใช้กดหยุด/ออกจากวิดีโอก่อนวิดีโอจบ (ยังเหลืออีก 21 นาทีที่ยังไม่ได้ทำ)
- **Expected Result**: ระบบคำนวณแคลอรี่โดยใช้เฉพาะเวลาที่ทำจริง 24 นาที (0.4 ชม.) ไม่ใช่ความยาวเต็มของ
  วิดีโอ (45 นาที) → kcal = 5.0 × 75 × 0.4 = **150 kcal** บันทึกเป็นแคลอรี่ของเซสชันนี้
- **Test Data**: น้ำหนักตัว 75 kg, MET 5.0 (เวทเทรนนิ่ง ความเข้มข้นปานกลาง), ความยาววิดีโอเต็ม 45 นาที,
  เวลาที่ทำจริงก่อนหยุด 24 นาที (0.4 ชม.) → ผลลัพธ์คาดหวัง 150 kcal (ไม่ใช่ 5.0×75×0.75=281.25 kcal
  ที่จะได้ถ้าคิดจากเวลาเต็มของวิดีโอ)
- **References**: REQ-05, AC-REC-2-02, [user-journeys.md#rec-2](../../../02-design/01-prototypes/user-journeys.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-req-05)

### TC-REC-2-004 — มีข้อมูลจาก wearable ใช้ค่านั้นแทนค่าประมาณ MET

- **Pre-condition**: ผู้ใช้เชื่อมต่อ wearable สำเร็จแล้ว (INT-3) กำลังเล่นวิดีโอ "คาร์ดิโอ" ความเข้มข้น
  "ปานกลาง" (MET = 6.0) น้ำหนักตัว 68 kg เวลาที่ทำจริง 35 นาที (ค่าประมาณจากสูตร MET จะได้ 6.0 × 68 ×
  (35/60) ≈ 238 kcal) แต่ wearable ส่งค่าแคลอรี่ที่วัดได้จริงจากอัตราการเต้นหัวใจมาให้ = 255 kcal
- **Test Steps**:
  1. ผู้ใช้เล่นวิดีโอจนจบ โดยมี wearable เชื่อมต่อและส่งข้อมูลตลอดเซสชัน
  2. ผู้ใช้กด "จบวิดีโอ" / วิดีโอจบอัตโนมัติ
- **Expected Result**: ระบบยังคำนวณค่าประมาณจากสูตร MET ได้ (≈238 kcal) แต่เนื่องจากมีข้อมูลจาก wearable
  ระบบใช้ค่าจาก wearable (**255 kcal**) แทนค่าประมาณ MET ในการบันทึกแคลอรี่เผาผลาญของเซสชันนี้ พร้อมระบุ
  แหล่งที่มาของค่าว่า "จากข้อมูล wearable" (ตามที่ prototype `07-workout-result.html` แสดง source note)
- **Test Data**: น้ำหนักตัว 68 kg, MET 6.0 (คาร์ดิโอ ปานกลาง), เวลาที่ทำจริง 35 นาที → ค่าประมาณ MET ≈238
  kcal, ค่าจาก wearable = 255 kcal → ผลลัพธ์ที่บันทึกคาดหวัง 255 kcal (ใช้ wearable ไม่ใช่ค่าประมาณ)
- **References**: REQ-05, AC-REC-2-03, INT-3 (AC-INT-3-01), [user-journeys.md#rec-2](../../../02-design/01-prototypes/user-journeys.md#rec-2--คำนวณแคลอรี่เผาผลาญจริง-req-05)

### TC-REC-2-005 — ส่ง sessionId ที่ไม่มีอยู่จริง ระบบต้อง reject ก่อนเขียนข้อมูล (NFR-12)

> **หมายเหตุ testability (อัปเดต 2026-09-26)**: เดิม test case นี้ mark ว่า "ยัง execute ไม่ได้ในรอบนี้"
> เพราะสมมติว่าต้องรอ backend/Cloud Function จริง (ดู [test-plan.md §4 Risk
> R12](../test-plan.md#4-risk-management)) — **ข้อนี้ล้าหลังแล้ว**: ยืนยันจากโค้ดจริงว่า backend ของ
> `POST /workouts/sessions/{sessionId}/complete` implement แล้วที่
> `apps/web/server/routes/exertion-calorie/index.ts` (ใช้ `assertDocExists` ตรวจ referential existence
> ของ `sessionId` ก่อนเขียนข้อมูลเสมอ — ตรงกับ Expected Result ด้านล่างทุกประการ เหมือนกับที่ INT-3's
> TC-INT-3-003 ถูกอัปเดตไปแล้วเมื่อ 2026-09-25 ด้วยหลักฐานเดียวกัน) — **test case นี้ execute ได้จริงแล้ว
> ในรอบนี้** ไม่ต้องรอ `TASK-INFRA-01` อีกต่อไป

- **Pre-condition**: มี `sessionId` ตัวอย่างที่ไม่ตรงกับ Workout Session ใดของผู้ใช้ในระบบ เช่น
  `"sess_a1b2c3"` (ไม่เคยถูกสร้างไว้ หรือถูกลบไปแล้ว)
- **Test Steps**:
  1. Client เรียก `POST /api/workouts/sessions/{sessionId}/complete` โดยใช้ `sessionId` = `"sess_a1b2c3"`
     พร้อมเวลาที่ใช้จริง 20 นาที
  2. สังเกต response ที่ได้กลับมา
  3. ตรวจสอบว่ามี Actual Calorie Burn หรือ Daily Log ใหม่ถูกสร้างขึ้นจากคำขอนี้หรือไม่
- **Expected Result**: ระบบตรวจสอบว่า session ปลายทางมีอยู่จริงก่อนเขียนข้อมูลเสมอ (referential existence
  validation ตาม NFR-12 ผ่าน `assertDocExists`) พบว่าไม่มีอยู่จริง จึงตอบกลับด้วย `404` (`"sessionId not
  found."` ตามที่ระบุไว้แล้วใน api-spec.md §3.3) ไม่มีการสร้าง Actual Calorie Burn หรือ Daily Log ใด ๆ
  จากคำขอนี้
- **Test Data**: `sessionId` ทดสอบ = `"sess_a1b2c3"` (ไม่มีอยู่จริงในระบบ), เวลาที่ใช้จริงที่ส่งมาด้วย =
  20 นาที (ค่าตัวอย่าง ไม่มีผลต่อผลลัพธ์เพราะคำขอถูก reject ก่อนคำนวณ)
- **References**: REQ-05, NFR-12, AC-REC-2-04, [api-spec.md §3.3](../../../02-design/02-technical/api-spec.md),
  [database-schema.md §8.3](../../../02-design/02-technical/database-schema.md#83-fk--constraint-enforcement-migration-ย้ายจาก-schema-level-ไป-cloud-function)
  — ไม่มีลิงก์ user-journeys.md เพราะ scenario นี้เป็นระดับ API/backend validation ไม่ใช่ Alt/Edge Case
  ของ journey (ดูหมายเหตุใต้ AC-REC-2-04 ใน acceptance-criteria.md) · ยืนยันจากโค้ดจริง
  `apps/web/server/routes/exertion-calorie/index.ts`, `apps/web/server/assertDocExists.ts`

---

## REC-3 — เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม

Backlog: [REC-3](../../../01-requirements/backlog.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม) ·
User Journey: [REC-3](../../../02-design/01-prototypes/user-journeys.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม-req-06) ·
Prototype: [05-daily-dashboard.html](../../../02-design/01-prototypes/v1/05-daily-dashboard.html)

### TC-REC-3-001 — กดเปลี่ยนวิดีโอ แคลอรี่เป้าหมายของวันไม่เปลี่ยน

- **Pre-condition**: ผู้ใช้มีวิดีโอที่แนะนำอยู่แล้วจาก REC-1 คือ "คาร์ดิโอเผาผลาญเบา ๆ 25 นาที" (≈210 kcal)
  เป้าหมายแคลอรี่ของวันนี้ = 620 kcal อุปกรณ์ = ไม่มีอุปกรณ์ คลังวิดีโอที่ยังไม่ถูกปฏิเสธอีก 2 รายการ:
  "เวทเทรนนิ่งทั้งตัว 30 นาที" (≈230 kcal, ต้องดัมเบล — ถูกกรองออกด้วย equipment filter อยู่แล้ว) และ
  "HIIT เผาผลาญไว 20 นาที" (≈240 kcal, bodyweight)
- **Test Steps**:
  1. ผู้ใช้กดปุ่ม "เปลี่ยนวิดีโอ" / "ลองวิดีโออื่น" บนหน้า Daily Dashboard
  2. สังเกตค่าเป้าหมายแคลอรี่ของวันบนหน้าจอ และวิดีโอที่แสดงใหม่
- **Expected Result**: ค่าเป้าหมายแคลอรี่ของวัน (620 kcal) ยังคงแสดงเหมือนเดิมไม่เปลี่ยนแปลง ระบบค้นหาวิดีโอ
  ใหม่ด้วย filter อุปกรณ์เดิม (ไม่มีอุปกรณ์) โดยไม่รวมวิดีโอ "คาร์ดิโอเผาผลาญเบา ๆ 25 นาที" ที่เพิ่งถูกปฏิเสธ
  แล้วแสดง "HIIT เผาผลาญไว 20 นาที" แทนที่วิดีโอเดิม
- **Test Data**: เป้าหมายวันนี้ 620 kcal (คงเดิม), อุปกรณ์ = ไม่มีอุปกรณ์, วิดีโอเดิม = คาร์ดิโอ 210 kcal
  (ถูกปฏิเสธ), วิดีโอใหม่ที่คาดหวัง = HIIT 240 kcal
- **References**: REQ-06, AC-REC-3-01, [user-journeys.md#rec-3](../../../02-design/01-prototypes/user-journeys.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม-req-06)

### TC-REC-3-002 — กดเปลี่ยนวิดีโอซ้ำจนไม่เหลือ candidate ที่ใช้งานได้ ระบบแจ้งไม่พบ ไม่ขยายเกณฑ์/ค้นซ้ำ

> **แก้ไข 2026-08-31 (factual correction)**: Expected Result เดิมระบุว่าระบบ "ขยายเกณฑ์การค้นหา" เป็นทาง
> เลือกหนึ่ง ซึ่งไม่มีอยู่จริงใน implementation ที่ ship แล้ว (REC-3 ใช้อัลกอริทึมเดียวกับ REC-1 —
> single-pass ไม่มีการขยายเกณฑ์/ค้นซ้ำ ดู [detailed-design/02-daily-youtube-recommendation.md § REC-3](../../../02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม-req-06))
> — แก้ให้เหลือผลลัพธ์เดียวที่ตรงกับจริง: แจ้งผู้ใช้ทันทีโดยไม่ขยายเกณฑ์

- **Pre-condition**: ผู้ใช้กดปุ่ม "เปลี่ยนวิดีโอ" มาแล้ว 2 ครั้ง ปฏิเสธไปแล้วทั้ง "คาร์ดิโอเผาผลาญเบา ๆ 25
  นาที" (210 kcal) และ "HIIT เผาผลาญไว 20 นาที" (240 kcal) อุปกรณ์ = ไม่มีอุปกรณ์ การค้นหา YouTube ครั้งใหม่
  (ไม่รวมวิดีโอปัจจุบันและวิดีโอที่ถูกปฏิเสธไปแล้วทั้งหมด) ไม่คืน candidate ที่ใช้งานได้ (embed ได้) เลยแม้แต่
  รายการเดียว
- **Test Steps**:
  1. ผู้ใช้กดปุ่ม "เปลี่ยนวิดีโอ" อีกครั้งเป็นครั้งที่ 3 (เรียก `POST /workouts/today/recommendation/swap`)
  2. สังเกต response และข้อความที่แสดงบนหน้าจอ
  3. ตรวจสอบว่าระบบมีการเรียกค้นหา YouTube ซ้ำเป็นรอบที่สอง หรือขยายเกณฑ์การค้นหาแต่อย่างใดหรือไม่
- **Expected Result**: ระบบค้นหา YouTube ใหม่**เพียงครั้งเดียว** (single-pass, ใช้อัลกอริทึมเดียวกับ REC-1)
  ตามเงื่อนไข (อุปกรณ์ไม่มีอุปกรณ์ + ไม่รวมวิดีโอปัจจุบัน/ที่ถูกปฏิเสธแล้ว) แล้วไม่เหลือ candidate ที่ใช้งาน
  ได้เลย จึงคืน `409 Conflict` ("ไม่พบวิดีโอที่ตรงพอ") ให้ผู้ใช้ทันที — **ไม่มี**การเรียกค้นหา YouTube ซ้ำ
  เป็นรอบที่สอง และ**ไม่มี**การขยายเกณฑ์การค้นหาใด ๆ ทั้งสิ้น
- **Test Data**: อุปกรณ์ = ไม่มีอุปกรณ์, วิดีโอที่ถูกปฏิเสธแล้ว = {คาร์ดิโอ 210 kcal, HIIT 240 kcal},
  candidate ที่ใช้งานได้จากการค้นหาครั้งใหม่ = 0 รายการ
- **References**: REQ-06, AC-REC-3-02 (แก้ไข 2026-08-31),
  [detailed-design/02-daily-youtube-recommendation.md § REC-3](../../../02-design/02-technical/detailed-design/02-daily-youtube-recommendation.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม-req-06),
  [user-journeys.md#rec-3](../../../02-design/01-prototypes/user-journeys.md#rec-3--เปลี่ยนวิดีโอโดยคงเป้าแคลอรี่เดิม-req-06)

---

## REC-4 — วอร์มอัพ–คูลดาวน์อัตโนมัติ

Backlog: [REC-4](../../../01-requirements/backlog.md#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ) ·
User Journey: [REC-4](../../../02-design/01-prototypes/user-journeys.md#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ-req-07) ·
Prototype: [06-workout-session.html](../../../02-design/01-prototypes/v1/06-workout-session.html)

### TC-REC-4-001 — วิดีโอหลักความเข้มข้นสูง แทรกวอร์มอัพ 3 นาที + คูลดาวน์ 3 นาทีอัตโนมัติ

- **Pre-condition**: ระบบเลือกวิดีโอหลักให้ผู้ใช้แล้ว (จาก REC-1) คือ "HIIT เผาผลาญไว 20 นาที" ระดับ
  ความเข้มข้น = "สูง"
- **Test Steps**:
  1. ผู้ใช้เปิดหน้าเซสชันออกกำลังกาย (Workout Session)
  2. สังเกตลำดับขั้นตอน (stage indicator) ที่ระบบแสดง
- **Expected Result**: ระบบตรวจพบว่าความเข้มข้นของวิดีโอหลัก = "สูง" จึงแทรกวิดีโอวอร์มอัพ 3 นาทีไว้ก่อน
  วิดีโอหลัก และคูลดาวน์ 3 นาทีไว้หลังวิดีโอหลักโดยอัตโนมัติ รวมเป็นเซสชันเดียว แสดงเป็น 3 ขั้นตอนต่อเนื่อง:
  วอร์มอัพ (3 นาที) → หลัก (20 นาที) → คูลดาวน์ (3 นาที) รวมความยาวเซสชันทั้งหมด 26 นาที ตรงกับที่
  prototype `06-workout-session.html` แสดง stage indicator 3 ขั้น
- **Test Data**: วิดีโอหลัก = "HIIT เผาผลาญไว 20 นาที", ความเข้มข้น = สูง, วอร์มอัพ = 3 นาที, คูลดาวน์ = 3
  นาที → รวมเซสชัน 26 นาที (3 ขั้นตอน)
- **References**: REQ-07, AC-REC-4-01, [user-journeys.md#rec-4](../../../02-design/01-prototypes/user-journeys.md#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ-req-07)

### TC-REC-4-002 — วิดีโอหลักความเข้มข้นปานกลาง ไม่แทรกวอร์มอัพ–คูลดาวน์

- **Pre-condition**: ระบบเลือกวิดีโอหลักให้ผู้ใช้แล้ว คือ "คาร์ดิโอเผาผลาญเบา ๆ 25 นาที" ระดับความเข้มข้น =
  "ปานกลาง"
- **Test Steps**:
  1. ผู้ใช้เปิดหน้าเซสชันออกกำลังกาย (Workout Session)
  2. สังเกตลำดับขั้นตอน (stage indicator) ที่ระบบแสดง
- **Expected Result**: ระบบตรวจพบว่าความเข้มข้นของวิดีโอหลัก = "ปานกลาง" (ไม่ใช่ "สูง") จึงแสดงวิดีโอหลัก
  ตามปกติแบบ single-segment player ไม่มีการแทรกวอร์มอัพหรือคูลดาวน์ใด ๆ ความยาวเซสชัน = 25 นาที เท่ากับ
  ความยาววิดีโอหลักเดิม ไม่มี stage indicator แบบ 3 ขั้น
- **Test Data**: วิดีโอหลัก = "คาร์ดิโอเผาผลาญเบา ๆ 25 นาที", ความเข้มข้น = ปานกลาง → ความยาวเซสชัน 25 นาที
  (ไม่มีวอร์มอัพ/คูลดาวน์แทรก)
- **References**: REQ-07, AC-REC-4-02, [user-journeys.md#rec-4](../../../02-design/01-prototypes/user-journeys.md#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ-req-07)

### TC-REC-4-003 — ผู้ใช้ข้ามวอร์มอัพเอง นับเฉพาะเวลา/แคลอรี่ที่ทำจริง

- **Pre-condition**: ผู้ใช้อยู่ในเซสชัน "HIIT เผาผลาญไว 20 นาที" (ความเข้มข้นสูง) ที่มีวอร์มอัพ 3 นาทีแทรก
  อัตโนมัติแล้วตาม TC-REC-4-001 ขั้นตอนปัจจุบันคือวอร์มอัพ ปุ่ม "ข้ามวอร์มอัพ" แสดงอยู่ (ตามที่ prototype
  `06-workout-session.html` แสดงปุ่ม Ghost/Text เฉพาะระหว่างขั้นวอร์มอัพ) น้ำหนักตัวผู้ใช้ 60 kg
- **Test Steps**:
  1. ผู้ใช้เล่นวอร์มอัพไปได้ 30 วินาที
  2. ผู้ใช้กดปุ่ม "ข้ามวอร์มอัพ"
  3. ผู้ใช้เล่นวิดีโอหลัก "HIIT" จนครบ 20 นาที ตามด้วยคูลดาวน์จนครบ 3 นาที
  4. ผู้ใช้กด "จบวิดีโอ" เมื่อจบเซสชัน
- **Expected Result**: ปุ่ม "ข้ามวอร์มอัพ" เลื่อนขั้นตอนไปที่ "หลัก" ทันทีและซ่อนปุ่มไป (ตาม UI ของ prototype)
  ระบบนับเฉพาะเวลาที่ทำจริงของแต่ละส่วน — วอร์มอัพนับเพียง 30 วินาทีที่ทำจริง (ไม่ใช่เต็ม 3 นาที) รวมกับ
  วิดีโอหลัก 20 นาทีเต็ม และคูลดาวน์ 3 นาทีเต็ม ในการคำนวณแคลอรี่ ระบบยังคงใช้สูตร MET ตาม REC-2 กับเวลาที่
  ทำจริงเท่านั้น เช่น ส่วนวิดีโอหลัก (MET 10.0 × น้ำหนัก 60 kg × 20 นาที) ได้ 200 kcal เท่ากับกรณีไม่มีการ
  ข้ามใด ๆ ในระหว่างวิดีโอหลัก/คูลดาวน์ (อ้างอิงวิธีคำนวณเดียวกับ TC-REC-2-002) — ไม่มีการนับเวลา/แคลอรี่ของ
  ส่วนวอร์มอัพที่ยังไม่ได้ทำ (2.5 นาทีที่เหลือ)
- **Test Data**: น้ำหนักตัว 60 kg, วอร์มอัพที่ทำจริง 30 วินาที (จากทั้งหมด 3 นาที), วิดีโอหลัก HIIT ความ
  เข้มข้นสูง (MET 10.0) 20 นาทีเต็ม, คูลดาวน์ 3 นาทีเต็ม → กรณีวิดีโอหลัก: kcal = 10.0 × 60 × (20/60) =
  200 kcal
- **References**: REQ-07, REQ-05 (การคำนวณ MET), AC-REC-4-03, AC-REC-2-02 (หลักการนับเฉพาะเวลาที่ทำจริง),
  [user-journeys.md#rec-4](../../../02-design/01-prototypes/user-journeys.md#rec-4--วอร์มอัพคูลดาวน์อัตโนมัติ-req-07)

---

## ยังไม่มี test case ครอบคลุม (gap จาก upstream)

จุดต่อไปนี้ถูก `acceptance-criteria.md` ระบุไว้แล้วว่าเป็นพารามิเตอร์/พฤติกรรมที่ยังไม่ถูกกำหนดใน
`01-spec/` และ `user-journeys.md` (ไม่ใช่แค่ยังไม่มี AC scenario) — ไฟล์นี้จึง **ไม่สร้าง test case ขึ้นมาเอง**
เพื่อเดา behavior ที่ยังไม่ได้นิยาม ตามกติกาของ `test-suite-builder`:

1. ~~**REC-1 (REQ-04)** — เกณฑ์ tolerance ที่แน่นอนว่าวิดีโอต้อง "ใกล้เคียง" เป้าหมายแคลอรี่แค่ไหนถึงเรียกว่า
   ตรงเป้า ยังไม่ถูกกำหนดค่า~~ — **resolved 2026-08-31**: ไม่มีตัวเลข tolerance ใด ๆ เลย ระบบใช้ขั้นตอน
   จับคู่ด้วย AI แบบ best-effort แทน (ดู AC-REC-1-04/TC-REC-1-005 ใหม่) — TC-REC-1-001/002 ยังคงอธิบาย
   behavior เชิงคุณภาพ ("AI เลือกที่ใกล้เคียงที่สุดจาก candidate ที่ค้นพบ") ซึ่งสอดคล้องกับกลไก best-effort
   นี้อยู่แล้ว ไม่ใช่ gap อีกต่อไป
2. **REC-4 (REQ-07)** — เวลา/แคลอรี่ของวอร์มอัพ-คูลดาวน์นับรวมในเป้าหมายรายวัน (สำหรับ PLN-3/REC-1) หรือไม่
   ยังไม่ถูกกำหนด (ดู [Open Questions ข้อ 2](../../../02-design/01-prototypes/user-journeys.md#open-questions))
   — ไม่มี test case ตรวจสอบว่าแคลอรี่จากวอร์มอัพ/คูลดาวน์ถูกรวมเข้ากับยอดสะสมของวันหรือไม่ (TC-REC-4-001/003
   ตรวจสอบเฉพาะกลไก insert/skip ของวอร์มอัพ-คูลดาวน์เอง ไม่ตรวจการรวมยอดกับเป้าหมายรายวัน)

---

## ความครอบคลุมโดย automated E2E

เทสต์อัตโนมัติเหล่านี้รันกับ stack ในเครื่อง + Firebase Emulator (`smartfit_daily_app/apps/web/e2e-local/`, `npm run test:e2e:local` (จาก `apps/web`) — เขียนข้อมูลได้เพราะไม่แตะ
production, วิดีโอแนะนำถูก stub ที่เบราว์เซอร์ ไม่เรียก YouTube/Claude จริง ดู [test-plan.md §3](../test-plan.md#3-test-environment))
ใช้ test data ของตัวเอง (หญิง 25 ปี 60 กก. 165 ซม. ปานกลาง, ไม่มีอุปกรณ์, "กระชับสัดส่วน" → TDEE 2,085 kcal,
เป้าเผาผลาญ 180 kcal/วัน) จึงเป็น**อีกชุด test data ของ AC เดียวกัน** ไม่ได้แทน test data ใน TC — รันทั้งบน
desktop และมือถือ (Pixel 7) เพิ่ม 2026-09-26

| Test Case | automated test (`e2e-local/`) | ต่างจาก TC อย่างไร |
|---|---|---|
| AC-REC-2-01 (TC-REC-2-001) | `logging.spec.ts` — วิดีโอคาร์ดิโอความเข้มข้นปานกลาง (MET 6) 60 กก. 31 นาที → หน้าผลลัพธ์แสดง 186 kcal และ server บันทึก 186 kcal | 60 กก. 31 นาที แทน 70 กก. 30 นาทีของ TC — วิดีโอถูก stub เป็น timer ธรรมดา (ไม่มี YouTube player) และใช้ `page.clock` เร่งเวลา |

REC-1/REC-3/REC-4 ยังไม่มี E2E เพราะการเลือกวิดีโอเรียก YouTube/Claude จริง ซึ่ง E2E ทั้งสองชุดตั้งใจ stub ไว้ —
ครอบคลุมด้วย API test ที่ `server/routes/content-recommendation/index.test.ts` แทน

## สรุปจำนวน Test Case ต่อ Feature

| Feature ID | AC Scenario | Test Case | หมายเหตุ |
|---|---|---|---|
| REC-1 | 4 (AC-REC-1-01..04) | 5 (TC-REC-1-001..005) | AC-REC-1-01 มี 2 test case (variation อุปกรณ์/เป้าหมาย); AC-REC-1-04 ใหม่ (เพิ่ม 2026-08-31, AI best-effort matching) → TC-REC-1-005 |
| REC-2 | 4 (AC-REC-2-01..04) | 5 (TC-REC-2-001..005) | AC-REC-2-01 มี 2 test case (variation ประเภท/ความเข้มข้น/น้ำหนัก); AC-REC-2-04 ใหม่ (NFR-12, เพิ่ม 2026-08-29) — **TC-REC-2-005 execute ได้จริงแล้ว (อัปเดต 2026-09-26 — backend implement แล้ว, ดู test-plan.md R12)** |
| REC-3 | 2 (AC-REC-3-01..02) | 2 (TC-REC-3-001..002) | 1:1 |
| REC-4 | 3 (AC-REC-4-01..03) | 3 (TC-REC-4-001..003) | 1:1 |
| **รวม** | **13** | **15** | |

> อัปเดต 2026-08-31 (`test-suite-builder`, factual correction): audit เทียบกับโค้ดจริงที่ ship แล้ว (commit
> `b463436`) พบว่า **TC-REC-1-003 และ TC-REC-3-002 ขัดกับ implementation จริง** (ทั้งคู่เคยทดสอบ/อ้างถึง
> "ระบบขยายเกณฑ์การค้นหา" ซึ่งไม่มีอยู่จริง) จึงเขียนใหม่ให้ตรงกับพฤติกรรมจริง (single-pass, ไม่มีการขยาย
> เกณฑ์/ค้นซ้ำ) และเพิ่ม **TC-REC-1-005** ใหม่ครอบคลุม **AC-REC-1-04** (การจับคู่ด้วย AI แบบ best-effort) ที่
> เพิ่มเข้า `acceptance-criteria.md` ในรอบเดียวกัน — REC-1 จาก 3 AC/4 TC เป็น **4 AC/5 TC**

---

อ้างอิงต้นฉบับ: [acceptance-criteria.md](../../../01-requirements/acceptance-criteria.md) ·
[backlog.md](../../../01-requirements/backlog.md) ·
[user-journeys.md](../../../02-design/01-prototypes/user-journeys.md) ·
[01-spec/20260823-02-daily-youtube-recommendation.md](../../../01-requirements/01-spec/20260823-02-daily-youtube-recommendation.md)
