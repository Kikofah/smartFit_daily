# Database Schema (Conceptual / Logical Data Model) — smartFit_daily

- **ประเภทเอกสาร:** Database Schema — Conceptual/Logical Data Model (ไม่ผูก DBMS จริง)
- **สถานะเอกสาร:** Draft
- **วันที่สร้าง:** 2026-08-28
- **อัปเดตล่าสุด:** 2026-09-25 (รอบ 13) — `feature-list-journey` เพิ่งเติม 2 กติกาธุรกิจใหม่เข้า REQ-18
  (`01-spec/20260823-04-smart-integrations.md`, ยืนยันจากผู้ใช้งาน 2026-09-25) และ implement จริงแล้วใน
  `apps/web/server/routes/pairing/index.ts`/`routes/integration-gateway/index.ts`: (1) **rate limit เมื่อ
  กรอกรหัสจับคู่ผิดซ้ำ** — 5 ครั้งภายใน 15 นาทีต่อ client IP (เก็บเป็น hash เท่านั้น ไม่ใช่ IP ดิบ) → ล็อก
  ชั่วคราว, รีเซ็ตทันทีเมื่อ redeem สำเร็จ (2) **1 บัญชีมีรหัสจับคู่ที่ใช้งานได้ทีละ 1 รหัส** — ขอรหัสใหม่แล้ว
  รหัสเก่าที่ยังไม่หมดอายุ/ยังไม่ถูกใช้ถูกลบทิ้งทั้งหมด และ (3) กลไก sync แคลอรี่จาก wearable เข้ากับ session
  ที่ปิดจบไปแล้ว (retroactive correction ด้วยส่วนต่าง/delta ไม่ใช่ค่าเต็ม เพื่อไม่ให้ re-sync นับซ้ำ) —
  เพิ่มเนื้อหาดังนี้: **เพิ่มตารางใหม่ 3.20 `pairing_redeem_rate_limit`** (เก็บ `client_ip_hash`/
  `failed_count`/`window_started_at`) — **หมายเหตุการตัดสินใจสำคัญ**: ตารางนี้**ไม่ใช่** Conceptual Data
  Entity แยกใน HLA §5 (HLA ไม่เคยระบุ rate-limit counter ไว้เลย ต่างจาก `pairing_credential` ที่มีอยู่แล้ว
  ใน HLA §5 ตรงๆ) — ตัดสินใจเองว่า**ไม่จำเป็นต้องส่งกลับ `architecture-builder` ก่อน** เพราะเป็น
  security/anti-abuse state ล้วน (คล้าย lockout counter ที่ HLA ไม่เคยโมเดล failed-login-attempt เป็น data
  entity ที่ไหนเลยในเอกสารเช่นกัน — เป็นเรื่อง cross-cutting security ไม่ใช่ "ข้อมูลหลักที่ระบบต้องรู้จัก" ตาม
  นิยามขอบเขตของ HLA §5 เอง) และ HLA §3.1/§4.5 มอบหมายหน้าที่ "ตรวจสอบว่ารหัสถูกต้อง/ไม่หมดอายุ/ยังไม่ถูกใช้"
  ให้ Account & Session Management ไว้แล้ว ส่วนนี้เป็นเพียงกลไก enforcement เสริมของหน้าที่เดิมนั้น ไม่ใช่
  concept ทางธุรกิจใหม่ — เก็บเป็นบันทึกไว้ว่าเป็นทางเลือกที่แนะนำ (ไม่ใช่แนวทางเดียว) และแนะนำให้
  `architecture-builder` พิจารณาเติมประโยคสั้นๆ ใน HLA §7 (Security/Privacy) ตอนรอบถัดไปเพื่อปิด open point
  §8 ข้อ 7 ให้ครบถ้วนยิ่งขึ้น (ไม่ใช่ blocker) — เพิ่ม column `log_date` (`date`, ไม่บังคับจนกว่าจะจบเซสชัน)
  ใน **`workout_session` (หัวข้อ 3.5)** — บันทึกว่า kcal ของ session นี้ถูกนำไปรวมกับ `daily_log` ของวันไหน
  (ตั้งตอนจบเซสชัน) เพื่อให้ wearable reading ที่มาซิงค์ทีหลัง (อาจข้ามเที่ยงคืน) แก้ไข `daily_log` ของวันที่
  ถูกต้องเสมอ ไม่ใช่ "วันนี้" ของตอนซิงค์ — เพิ่ม note ใหม่ในตาราง 3.17 `pairing_credential` เรื่อง
  invalidate-on-create — เพิ่มกติกาใหม่ 2 ข้อในหัวข้อ 4 (ข้อ 10-11: one-live-code-per-account,
  redeem rate limiting), เพิ่ม 1 ข้อใหม่ใน 4 สำหรับ retroactive wearable correction, เพิ่ม bullet ใหม่ใน
  หัวข้อ 5 (Query/Access Pattern), resolve หัวข้อ 6 ข้อ 11 (`~~...~~` — one-live-code-per-account ยืนยัน
  แล้ว) — **เพิ่มแถวใหม่ในหัวข้อ 8.2/8.3 (auto-sync ตามกติกา Stack Mapping Appendix freshness แม้
  `tech-stack.md` ยังไม่ reconcile เรื่องนี้ก็ตาม เพราะเป็นการออกแบบเพิ่มเติมของ `api-db-spec-builder` เอง
  ตาม pattern เดียวกับที่ `pairing_credential`/account-deletion-cascade เคยทำมาก่อน)** — audit หัวข้อ 1, 2,
  3.1-3.16, 3.18-3.19, 7 แล้วไม่พบ drift อื่นจากรอบนี้ (ดู log [2026-09-25](../../05-log/20260925-log.md))
- **อัปเดตก่อนหน้า:** 2026-09-07 (รอบ 12, follow-up) — 2 open point ย่อยที่เพิ่มในรอบ 11 (หัวข้อ 6 ข้อ 12-13)
  ถูก patch ในโค้ดแล้ว: `DELETE /account` (`apps/web/server/routes/account-session/deleteAccount.ts`)
  เพิ่ม (1) ลบ `pairingCodes` ที่ `uid == userId` ก่อนลบ document ผู้ใช้/Auth account (ปิดช่องโหว่ Pairing
  Credential ตกค้าง) (2) try/catch รอบ `auth.deleteUser()` ที่ treat `auth/user-not-found` เป็นความสำเร็จ
  (ทำให้ operation idempotent) — resolve ข้อ 12/13 ด้วยรูปแบบ `~~...~~` **resolved** ตาม convention เดิม
  พร้อมแก้ข้อยกเว้น `pairing_credential` ในหัวข้อ 4 ข้อ 9 (เดิมบอกว่าไม่ถูกลบ ตอนนี้ถูกลบด้วยแล้ว) และแก้แถว
  account deletion cascade ในหัวข้อ 8.3 ให้ตรงกับพฤติกรรมใหม่ — ไม่ใช่การ audit ใหม่ทั้งไฟล์ เป็นการปิด open
  point 2 ข้อที่ระบุมาโดยตรงเท่านั้น (ดู log [2026-09-07](../../05-log/20260907-log.md))
- **อัปเดตก่อนหน้า:** 2026-09-07 (รอบ 11) — resolve หัวข้อ 6 ข้อ 6 (`user_account` data retention เมื่อผู้ใช้
  ขอลบบัญชี): ฟีเจอร์ลบบัญชีถูก implement จริงแล้ว (`apps/web/server/routes/account-session/deleteAccount.ts`,
  `DELETE /api/account`, mount หลัง `authenticate` middleware) — ลบทุก document ใน 5 subcollection ใต้
  `users/{userId}` (`dailyLogs`/`dayStatus`/`weeklyPlanEntries`/`weightRecords`/`workoutSessions` — รวม
  embedded `session_video`/`session_rejected_video`/`actual_calorie_burn`/`wearable_reading` ที่อยู่ในนั้น)
  ก่อน → ลบ document `users/{userId}` เอง (รวม embedded `goal_selection`/`equipment_selection`/
  `streak_snapshot`/`weight_forecast_snapshot`/`integration_connection`/`today_recommendation_snapshot`+
  `today_recommendation_rejected_video`) → ลบ `user_account` (Firebase Auth account) เป็นลำดับสุดท้าย —
  **ยืนยันเป็น immediate hard-delete ทั้งหมด ไม่มี retention window/soft-delete** (grounded ใน NFR-06 ที่มี
  อยู่แล้วโดยตรง ไม่ใช่ business rule ใหม่ ไม่ต้องมี Feature ID/REQ ใหม่) resolve หัวข้อ 6 ข้อ 6 ด้วยรูปแบบ
  `~~...~~` **resolved** ตาม convention เดียวกับข้อ 9 — เพิ่มบรรทัดลำดับการลบใหม่ในหัวข้อ 4 (ข้อ 9,
  Relationships & Constraints, เจ้าของ: Account & Session Management), เพิ่มแถวใหม่ในหัวข้อ 8.3 (FK/
  Constraint Enforcement Migration) อ้างอิงไฟล์จริง, และเพิ่มจุดที่ยังไม่ได้ระบุใหม่ 2 ข้อในหัวข้อ 6 (ข้อ 12:
  `pairing_credential` ที่อ้างถึง `user_account_id` ที่ถูกลบไปแล้วไม่ถูกลบตามไปด้วย — orphan risk ที่บรรเทา
  ด้วย TTL 5 นาทีอยู่แล้ว, ข้อ 13: idempotency ของการเรียกซ้ำ ตรงกับที่เพิ่มใน `api-spec.md` §4 ข้อ 14) —
  ชี้แจงว่าข้อ 5 (data retention ของ `daily_log`/`weight_record` ระหว่างที่บัญชียังใช้งานปกติ) เป็นคนละประเด็น
  กับข้อ 6 ที่เพิ่ง resolve (ข้อ 6 คือตอนขอลบบัญชี ข้อ 5 คือ retention policy ระหว่างใช้งานปกติ) ยังไม่
  resolve — **ไม่แตะหัวข้อ 8.1/8.2 และไม่แตะหัวข้อ 1-3, 7** เพราะไม่มีตารางใหม่เกิดขึ้น (การลบไม่สร้าง entity
  ใหม่ ใช้ตารางเดิมที่มีอยู่แล้วทั้งหมด) — **ไม่แตะ `tech-stack.md`** (หน้าที่ `tech-stack-builder`) แต่ flag
  ในหัวข้อ 8 ว่ายังไม่ reconcile — audit เทียบกับ HLA/`01-spec/`/`backlog.md`/`user-journeys.md` แล้วไม่พบ
  Feature ID/REQ ใหม่ที่ต้องเพิ่ม เพราะ grounded ใน NFR-06 ที่มีอยู่แล้วเท่านั้น (ดู log
  [2026-09-07](../../05-log/20260907-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-31 (รอบ 10) — `feature-journey-writer` formalize การแยกเป้าหมายแคลอรี่ของ
  ONB-3/REQ-02 เป็น **2 ค่าแยกกัน** (ยืนยันแล้ว ตรวจสอบกับโค้ดจริง `apps/web/server/routes/personalization-profile/index.ts`
  และ `packages/shared-types/src/entities/personalizationProfile.ts` โดยตรง): เพิ่มคอลัมน์
  `daily_intake_target_kcal` (`decimal`) และคืนคอลัมน์ `is_safety_floor_applied` (`boolean`) กลับเข้า
  ตาราง `goal_selection` (หัวข้อ 3.3 และ ER Diagram หัวข้อ 2) — คอลัมน์ทั้งสองเคยมีอยู่แต่ถูกลบไปในการแก้ไข
  ก่อนหน้าที่ผิดพลาด แก้คำอธิบายของ `daily_calorie_target_kcal` ที่เคยผิดว่าเป็นค่า intake ที่ปรับ safety
  floor แล้ว ให้ถูกต้องว่าเป็น**เป้าหมายเผาผลาญจากการออกกำลังกาย ไม่มี safety floor** (ใช้โดย
  REC-1/PLN-3/INT-1 เหมือนเดิม) ส่วน `daily_intake_target_kcal`/`is_safety_floor_applied` เป็นคู่ intake
  ที่ reinstate กลับมา (ยังไม่มี component ใดบริโภคค่านี้ เตรียมไว้สำหรับฟีเจอร์บันทึกอาหารในอนาคต) — คืน
  แถว "Safety floor" กลับเข้าหัวข้อ 4 (Relationships & Constraints) และหัวข้อ 8.3 (FK/Constraint
  Enforcement) โดยอ้างอิงว่า `PUT /api/profile/goal` re-derive `isSafetyFloorApplied` ซ้ำฝั่ง server จาก
  `dailyIntakeTargetKcal` — ดู [log 2026-08-31](../../05-log/20260831-log.md)
- **อัปเดตก่อนหน้า:** 2026-08-31 (รอบ 9) — mechanical re-sync หัวข้อ 8 (ภาคผนวก: Stack Mapping) เท่านั้น
  ตามที่ `tech-stack-writer` เพิ่งอ่านโค้ดจริง (`apps/web/server/services/videoRecommender.ts`) แล้ว
  reconcile `tech-stack.md` §6.1 แถว **Content Recommendation** ให้ระบุรายละเอียดการ embed
  `users/{userId}.todaysRecommendation` (`computedFor`/`video`/`rejectedVideoIds`) ครบแล้ว — เพิ่มแถวใหม่ 2
  แถวใน **หัวข้อ 8.2** (ตาราง `today_recommendation_snapshot` และ `today_recommendation_rejected_video`
  หัวข้อ 3.18/3.19 ที่เพิ่มไปแล้วในรอบ 8 แต่ยังไม่มี mapping ในภาคผนวก) และแถวใหม่ 1 แถวใน **หัวข้อ 8.3**
  (recompute-on-cache-miss ของ `todaysRecommendation` ที่ Express route ต้อง enforce เอง ไม่มี
  TTL/trigger ให้ใช้ฟรี) — **ไม่แตะหัวข้อ 1-7 เลย** (เนื้อหาหลักถูกต้องอยู่แล้วตั้งแต่รอบ 8) เป็นการมิเรอร์
  ข้อเท็จจริงที่ตัดสินใจแล้วใน `tech-stack.md` เท่านั้น ไม่ใช่การตัดสินใจใหม่ (ดู
  [log 2026-08-31](../../05-log/20260831-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-31 (รอบ 8) — audit พบว่า `apps/web/server/routes/content-recommendation/index.ts`
  (shipped ใน commit `b463436`) เพิ่ม caching pattern ใหม่: แคชผลการเลือกวิดีโอแนะนำของวันนั้นไว้บน
  `users/{userId}.todaysRecommendation` (`computedFor`/`video`/`rejectedVideoIds`) เพื่อไม่ต้อง recompute
  ทุกครั้งที่ `GET`/`swap` recommendation ซ้ำในวันเดียวกัน — ตรวจสอบกับ `high-level-architecture.md` §3.3
  (Content Recommendation) และ §5 (entity **Video/Workout Content**) แล้วยืนยันว่านี่เป็น byproduct เชิง
  implementation ของ REC-1/REC-3 ที่ HLA โมเดลไว้แล้ว (recompute-and-cache ผลลัพธ์ของ entity ที่มีอยู่แล้ว)
  ไม่ใช่แนวคิดธุรกิจใหม่ที่ HLA ไม่ครอบคลุม จึงไม่ต้องส่งกลับ `architecture-builder` — เพิ่มตารางใหม่ 2 ตาราง
  ตาม pattern เดียวกับ `weight_forecast_snapshot`/`streak_snapshot` (cache แบบ recompute-and-overwrite
  รายวัน 1:1 กับผู้ใช้ ไม่มีประวัติ): **`today_recommendation_snapshot`** (หัวข้อ 3.18 — เก็บวันที่คำนวณ +
  วิดีโอที่เลือกล่าสุด โดย derive โครงสร้าง column วิดีโอจาก `session_video` หัวข้อ 3.6) และ
  **`today_recommendation_rejected_video`** (หัวข้อ 3.19 — รายการวิดีโอที่ถูกปฏิเสธสะสมตลอดวัน แยกจาก
  `session_rejected_video` หัวข้อ 3.7 อย่างตั้งใจ เพราะ scope คนละระดับ: ตัวใหม่นี้ครอบคลุมทุก recommendation
  call ก่อนเริ่มเซสชันจริงในวันนั้น ส่วน `session_rejected_video` ผูกกับ 1 เซสชันที่เริ่มไปแล้วเท่านั้น) —
  เพิ่มความสัมพันธ์ใหม่ 2 เส้นใน ER Diagram (หัวข้อ 2), เพิ่ม bullet ใหม่ในหัวข้อ 4 (Relationships &
  Constraints) และหัวข้อ 5 (Query/Access Pattern) — **ไม่แตะหัวข้อ 8 (ภาคผนวก: Stack Mapping)** เพราะยังไม่
  sync กับ `tech-stack.md` เดิมอยู่แล้ว (pre-existing drift ตาม CLAUDE.md § "Docs/code drift") ต้องรอ
  `tech-stack-builder` เดินกระบวนการก่อน — field name จริงจากโค้ดที่ควรใช้ต่อคือ
  `todaysRecommendation.computedFor`/`.video`/`.rejectedVideoIds` แบบ embedded บน `users/{userId}` เดียวกับ
  `weightForecastSnapshot` (ดู [log 2026-08-31](../../05-log/20260831-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-31 (รอบ 7) — เพิ่ม bullet ใหม่ในหัวข้อ 5 (Query/Access Pattern
  Considerations) ยืนยัน `weight_record` ค้นหาตาม `user_profile_id` + ช่วง `recorded_at` เป็น pattern
  ที่ INT-1 ใช้จริง — คู่กับ operation ใหม่ `GET /insights/weight-records` ที่เพิ่งเพิ่มใน `api-spec.md`
  § 3.7 (ไม่มีทางอ่านประวัติ `weight_record` กลับมาได้เลยมาก่อน) — **ไม่แตะตาราง `weight_record` เอง**
  (หัวข้อ 3.14) เพราะ column ที่มีอยู่ครบพอสำหรับ operation นี้แล้ว ไม่ใช่การ re-model ตาราง — ดู [log
  2026-08-31](../../05-log/20260831-log.md)
- **อัปเดตก่อนหน้า:** 2026-08-30 (รอบ 6) — Citation-only fix: `feature-journey-writer` formalize กลไก
  pairing-code เป็น Feature ID **INT-0** พร้อม business rule **REQ-18** ใหม่ (ดู `backlog.md` § INT-0
  และ `20260823-04-smart-integrations.md` § REQ-18) แทนที่การอ้างว่าเป็น "precondition ทางเทคนิค
  implicit ของ INT-2/INT-3 (REQ-12/REQ-13)" เดิม — แก้บรรทัด Feature ของตาราง `pairing_credential`
  (หัวข้อ 3.17) จาก "INT-2, INT-3 (implicit...)" เป็น "INT-0/REQ-18" และ resolve จุดที่ยังไม่ได้ระบุข้อ 9
  ในหัวข้อ 6 (เดิมบอกว่า "ยังไม่มี REQ number formal") ว่า resolve แล้ว — ไม่แตะ column/relationship/
  constraint อื่นใดของตารางนี้ (no re-modeling) — ไม่พบ citation อื่นต่อ REQ-12/REQ-13 ที่ต้องแก้ใน
  เอกสารนี้ (`integration_connection` หัวข้อ 3.16 ยังคงอ้าง INT-2/INT-3-REQ-12/REQ-13 ถูกต้องอยู่แล้ว
  เพราะเป็นตารางคนละเรื่อง — consent/connection state ไม่ใช่ pairing-code) (ดู [log
  2026-08-30](../../05-log/20260830-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-30 (รอบ 5) — Reconcile ตาม `tech-stack.md`/โค้ดจริง (`apps/web/server/routes/pairing/index.ts`
  ที่ `tech-stack-writer` อ่านตรงยืนยันแล้ว): (1) แก้ตาราง `pairing_credential` (หัวข้อ 3.17) — **ลบ column
  `is_used` boolean ออก** เพราะ implementation จริงบังคับ single-use ด้วยการ**ลบ document ทิ้งทันทีหลัง
  redeem สำเร็จ (delete-on-redeem)** แทนการตั้ง flag ที่ยังคงเก็บแถวไว้ ปรับ ER Diagram (หัวข้อ 2) และกติกา
  ธุรกิจข้อ 8 ในหัวข้อ 4 ให้ตรงกันแล้ว — นี่คือการแก้เอกสารให้ตรงกับพฤติกรรมที่ shipped ไปแล้วจริง ไม่ใช่การ
  ตัดสินใจ business rule ใหม่ (`expires_at`/field อื่นยังคงชื่อเดิม — เอกสารนี้เป็น logical model ใช้
  snake_case ตามธรรมเนียมของทุกตารางในไฟล์นี้อยู่แล้ว ไม่ใช่ camelCase ของ Firestore จริงที่อยู่ในภาคผนวก
  หัวข้อ 8 เท่านั้น) (2) mechanical re-sync หัวข้อ 8 (ภาคผนวก: Stack Mapping) ทั้งหมดให้ตรงกับ `tech-stack.md`
  §6.1/§6.2/§6.3 ฉบับล่าสุด (Express.js บน Google Cloud Run แทนที่ Firebase Cloud Functions เดิม, เพิ่มแถว
  `pairing_credential` ใน §8.2/§8.3 ที่ยังไม่มีมาก่อน) — audit หัวข้อ 1, 3.1-3.16, 5-7 แล้วไม่พบ drift อื่น
  (ดู [log 2026-08-30](../../05-log/20260830-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-30 (รอบ 4) — audit พบว่า `high-level-architecture.md` เพิ่งเพิ่มกลไกใหม่
  **Identity Handoff — Pairing-Code Mechanism** (§4.5, component interaction ระหว่าง Account & Session
  Management ↔ Integration Gateway) พร้อม conceptual data entity ใหม่ **Pairing Credential** (§5) — เพิ่ม
  ตาราง **`pairing_credential`** (หัวข้อ 3.17 ใหม่ท้ายตาราง — ตรงกับตำแหน่งสุดท้ายของ entity นี้ใน HLA §5)
  พร้อม entity/relationship ใหม่ในหัวข้อ 2 (ER Diagram: `USER_ACCOUNT ||--o{ PAIRING_CREDENTIAL`), เพิ่ม
  กติกา business rule ใหม่ 2 ข้อในหัวข้อ 4 (single-use + short-lived enforcement ที่เจ้าของคือ Account &
  Session Management, และหมายเหตุว่าตารางนี้**ไม่ได้อยู่ใต้ per-user isolation path เหมือนตารางอื่นทั้งหมด**
  — query หลักคือค้นด้วย `code` ไม่ใช่ `user_profile_id`/`user_account_id` จนกว่าจะ redeem สำเร็จ ตรงกับที่
  `api-spec.md` §2 ประกาศให้ `POST /auth/pairing-codes/redeem` เป็น operation เดียวที่ไม่ต้องยืนยันตัวตน
  ก่อนเรียก — เป็นข้อเท็จจริงเชิงออกแบบที่ตั้งใจ ไม่ใช่ช่องโหว่), เพิ่มหมายเหตุเดียวกันในหัวข้อ 5
  (Query/Access Pattern), และเพิ่มจุดที่ยังไม่ได้ระบุใหม่ 3 ข้อในหัวข้อ 6 (ดูข้อ 9-11) — **ไม่แตะหัวข้อ 8
  (ภาคผนวก: Stack Mapping)** ตามที่ผู้ใช้ยืนยันชัดเจนว่า `tech-stack.md` ยังไม่ reconcile จาก
  Firebase/Firestore เดิมมาเป็น stack จริงตามโค้ด (Express + web-first) — ตาราง `pairing_credential` ใหม่
  จึงยังไม่มี mapping ใน §8.1/§8.2/§8.3 เลย รอรวมกับงาน reconcile อื่นทั้งหมดในรอบ `tech-stack-builder`
  ถัดไป — audit หัวข้อ 1, 3.1-3.16, 7 แล้วไม่พบ drift อื่น (ดู
  [log 2026-08-30](../../05-log/20260830-log.md))
- **อัปเดตก่อนหน้า:** 2026-08-29 (รอบ 3) — sync หัวข้อ 8.2 (ภาคผนวก: Stack Mapping — แถว `user_account`) ให้
  ตรงกับ `tech-stack.md` §6.1 ฉบับสมบูรณ์ (mechanical re-sync ล้วน ไม่ใช่การตัดสินใจใหม่ — ไม่แตะเนื้อหาหลัก
  หัวข้อ 1-7): resolve ⚠️ placeholder เดิมของรอบ 2 — `user_account` ไม่ต้องมี Firestore document แยก
  เพราะ field ทั้งหมด map ตรงกับ Firebase Auth's `UserRecord` เองครบถ้วน
- **อัปเดตก่อนหน้า:** 2026-08-29 (รอบ 2) — audit พบว่า `high-level-architecture.md` เพิ่ง add Conceptual
  Component ใหม่ "Account & Session Management" (§3.1) ครอบคลุม ONB-0 (REQ-14–17) พร้อม entity ใหม่
  **User Account** (§5) แต่เอกสารนี้ยังไม่มีตารางรองรับเลย (เอกสารล้าหลัง ไม่ใช่ข้อขัดแย้ง) — เพิ่มตาราง
  **`user_account`** (หัวข้อ 3.1 ใหม่ — แบบ "thin identity anchor" ยืนยันจากผู้ใช้ 2026-08-29: เก็บเฉพาะ
  วิธีสมัคร/อีเมล/credential reference/เวลาสร้างบัญชี **ไม่เก็บ session status เป็น column** เพราะเป็นข้อมูล
  ephemeral ที่ external identity boundary จัดการเอง) แล้ว renumber ตารางเดิม 3.1–3.15 → 3.2–3.16, เพิ่ม
  FK `user_profile.user_account_id` (1:1) ในหัวข้อ 3.2 (เดิม 3.1) และในหัวข้อ 2 (ER Diagram), เพิ่มกติกา
  app-layer ใหม่ในหัวข้อ 4 (signup-method-conditional required fields), เพิ่มจุดที่ยังไม่ได้ระบุใหม่ 3 ข้อ
  ในหัวข้อ 6 (data retention ของ `user_account`, การ merge บัญชีข้ามวิธีสมัคร), และขยายหัวข้อ 8 (ภาคผนวก:
  Stack Mapping) ให้ระบุว่า `user_account` ยังไม่มี mapping ทางการใน `tech-stack.md` §6.1 (ตรงกับ open
  point เดียวกันที่ HLA §10 ทิ้งไว้) — audit หัวข้อ 1, 5, 7 แล้วไม่พบ drift อื่น (ดู
  [log 2026-08-29](../../05-log/20260829-log.md))
- **สร้างโดย:** skill `api-db-spec-builder`
- **อ้างอิงจาก:** [High Level Architecture](high-level-architecture.md),
  [Product Backlog](../../01-requirements/backlog.md),
  [Requirement ทั้ง 4 epic + NFR](../../01-requirements/01-spec/index.md)

## 1. ขอบเขตและหลักการ (Scope & Principles)

เอกสารนี้เป็น**โมเดลข้อมูลเชิงตรรกะ (logical data model)** — ใช้ **logical/abstract data type** เท่านั้น
(`string`, `integer`, `decimal`, `boolean`, `date`, `datetime`, `enum`, `identifier`) **ห้ามมี**
DBMS-specific type/syntax (เช่น `VARCHAR(255)`, `SERIAL`, `ObjectId`, `JSONB`), ห้ามระบุ index syntax
จริงหรือ storage engine

โมเดลนี้เลือกใช้แนวคิดแบบ **relational/table-based + ER Diagram** ตามที่ผู้ใช้ต้องการโดยตรง — **ไม่ใช่การ
ตัดสินใจแทนว่า production จะใช้ relational database จริง** เป็นเพียงโมเดลเชิงตรรกะที่ทำให้เห็นความสัมพันธ์
ของข้อมูลชัดเจนที่สุด ทีมสามารถ implement ด้วย storage แบบใดก็ได้ในภายหลัง

ทุกตารางในเอกสารนี้ derive จาก **Conceptual Data Entity** ของ [High Level Architecture](high-level-architecture.md)
(หัวข้อ 5) — ส่วนใหญ่เป็น 1:1 ยกเว้นที่ระบุเหตุผลไว้ชัดเจนในหัวข้อ 4 (Table Details)

## 2. ER Diagram

```mermaid
erDiagram
    USER_ACCOUNT ||--o| USER_PROFILE : "creates after signup"
    USER_ACCOUNT ||--o{ PAIRING_CREDENTIAL : "mints"
    USER_PROFILE ||--o| GOAL_SELECTION : "has current"
    USER_PROFILE ||--o{ EQUIPMENT_SELECTION : "has"
    USER_PROFILE ||--o{ WORKOUT_SESSION : "starts"
    WORKOUT_SESSION ||--o{ SESSION_VIDEO : "includes"
    WORKOUT_SESSION ||--o{ SESSION_REJECTED_VIDEO : "rejected during swap"
    WORKOUT_SESSION ||--o| ACTUAL_CALORIE_BURN : "produces"
    ACTUAL_CALORIE_BURN |o--o| WEARABLE_READING : "may be overridden by"
    USER_PROFILE ||--o{ WEEKLY_PLAN_ENTRY : "plans"
    USER_PROFILE ||--o{ DAY_STATUS : "marks Cheat/Rest"
    USER_PROFILE ||--o{ DAILY_LOG : "logs"
    USER_PROFILE ||--o| STREAK_SNAPSHOT : "has"
    USER_PROFILE ||--o| WEIGHT_FORECAST_SNAPSHOT : "has"
    USER_PROFILE ||--o{ WEIGHT_RECORD : "records"
    USER_PROFILE ||--o{ INTEGRATION_CONNECTION : "connects"
    USER_PROFILE ||--o| TODAY_RECOMMENDATION_SNAPSHOT : "has"
    TODAY_RECOMMENDATION_SNAPSHOT ||--o{ TODAY_RECOMMENDATION_REJECTED_VIDEO : "rejected today"

    USER_ACCOUNT {
        identifier id PK
        enum signup_method
        string email
        string credential_reference
        string external_provider_reference
        datetime created_at
    }
    USER_PROFILE {
        identifier id PK
        identifier user_account_id FK
        integer age
        enum sex
        decimal weight_kg
        decimal height_cm
        enum activity_level
        decimal tdee_kcal
    }
    GOAL_SELECTION {
        identifier id PK
        identifier user_profile_id FK
        enum goal_type
        decimal target_weight_kg
        decimal daily_calorie_target_kcal
        decimal daily_intake_target_kcal
        boolean is_safety_floor_applied
    }
    EQUIPMENT_SELECTION {
        identifier id PK
        identifier user_profile_id FK
        enum equipment_type
    }
    WORKOUT_SESSION {
        identifier id PK
        identifier user_profile_id FK
        datetime started_at
        decimal actual_duration_minutes
        enum status
        date log_date
    }
    SESSION_VIDEO {
        identifier id PK
        identifier workout_session_id FK
        enum role
        string external_video_id
        enum activity_type
        enum intensity
        decimal duration_minutes
    }
    SESSION_REJECTED_VIDEO {
        identifier id PK
        identifier workout_session_id FK
        string external_video_id
        datetime rejected_at
    }
    ACTUAL_CALORIE_BURN {
        identifier id PK
        identifier workout_session_id FK
        enum source
        decimal met_value
        decimal calculated_kcal
        identifier wearable_reading_id FK
    }
    WEARABLE_READING {
        identifier id PK
        identifier workout_session_id FK
        enum platform
        decimal calorie_value_kcal
        datetime recorded_at
    }
    WEEKLY_PLAN_ENTRY {
        identifier id PK
        identifier user_profile_id FK
        date plan_date
        enum planned_activity_type
        boolean is_default_auto
    }
    DAY_STATUS {
        identifier id PK
        identifier user_profile_id FK
        date status_date
        boolean is_cheat_rest
        datetime set_at
    }
    DAILY_LOG {
        identifier id PK
        identifier user_profile_id FK
        date log_date
        decimal minutes_exercised
        decimal accumulated_kcal
        enum completion_status
        enum source
    }
    STREAK_SNAPSHOT {
        identifier id PK
        identifier user_profile_id FK
        integer current_streak_days
        datetime computed_at
    }
    WEIGHT_RECORD {
        identifier id PK
        identifier user_profile_id FK
        decimal weight_kg
        string body_composition_note
        datetime recorded_at
        enum source
    }
    WEIGHT_FORECAST_SNAPSHOT {
        identifier id PK
        identifier user_profile_id FK
        date forecasted_goal_date
        decimal average_daily_deficit_kcal
        datetime computed_at
    }
    INTEGRATION_CONNECTION {
        identifier id PK
        identifier user_profile_id FK
        enum integration_type
        enum connection_status
        datetime connected_at
    }
    PAIRING_CREDENTIAL {
        identifier id PK
        string code
        identifier user_account_id FK
        datetime expires_at
        datetime created_at
    }
    TODAY_RECOMMENDATION_SNAPSHOT {
        identifier id PK
        identifier user_profile_id FK
        date computed_for_date
        string external_video_id
        string title
        decimal duration_minutes
        enum activity_type
        enum intensity
        decimal estimated_kcal
        boolean includes_warmup_cooldown
    }
    TODAY_RECOMMENDATION_REJECTED_VIDEO {
        identifier id PK
        identifier today_recommendation_snapshot_id FK
        string external_video_id
    }
    PAIRING_REDEEM_RATE_LIMIT {
        identifier id PK
        string client_ip_hash
        integer failed_count
        datetime window_started_at
    }
```

> หมายเหตุ: `PAIRING_REDEEM_RATE_LIMIT` ไม่มีเส้นความสัมพันธ์ (relationship) ไปยังตารางอื่นใดในไดอะแกรมนี้
> โดยตั้งใจ — คีย์หลักที่ใช้ค้นหาคือ `client_ip_hash` (hash ของ client IP) ไม่ใช่ผู้ใช้/บัญชี/รหัสจับคู่ใดๆ
> จึงไม่มี FK ผูกกับ `user_account`/`pairing_credential` (ดูหัวข้อ 3.20/4 สำหรับเหตุผลเต็ม)

## 3. Table Details

### 3.1 `user_account` ← User Account

ข้อมูลบัญชีผู้ใช้และวิธีที่ใช้ยืนยันตัวตน — เป็น identity anchor ที่มีอยู่ตั้งแต่ผู้ใช้สมัครสมาชิกสำเร็จ
ก่อนที่ `user_profile` จะถูกสร้าง — Feature: ONB-0/REQ-14, REQ-15, REQ-16, REQ-17

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | ค่าเดียวกับ `userId` ที่ HLA อ้างถึงตลอดทั้งเอกสาร |
| `signup_method` | `enum` | ใช่ | — | `email_password` / `google` / `apple` — กำหนดตอนสมัครและไม่เปลี่ยนภายหลัง (ยังไม่มี requirement รองรับการเปลี่ยนวิธีสมัครทีหลัง) |
| `email` | `string` | ใช่ | — | อีเมลที่ใช้สมัคร — กรอกเองสำหรับ `email_password` หรือได้รับจากผู้ให้บริการยืนยันตัวตนภายนอกสำหรับ `google`/`apple` (ตาม HLA §6.4) |
| `credential_reference` | `string` | บังคับเมื่อ `signup_method = email_password`, ไม่บังคับอื่น | — | ข้อมูลอ้างอิงที่ใช้ตรวจสอบตัวตนเชิงตรรกะเท่านั้น — **ไม่ใช่รหัสผ่านจริงและไม่ระบุวิธีจัดเก็บ/เข้ารหัส** (ตาม HLA §5) |
| `external_provider_reference` | `string` | บังคับเมื่อ `signup_method = google หรือ apple`, ไม่บังคับอื่น | — | ข้อมูลอ้างอิงไปยังบัญชีที่ผู้ให้บริการยืนยันตัวตนภายนอกออกให้ (ตาม HLA §6.4) |
| `created_at` | `datetime` | ใช่ | — | เวลาที่สร้างบัญชี — ใช้ประกอบ consent record-keeping ตาม NFR-11 |

> หมายเหตุ: **"สถานะเข้าสู่ระบบปัจจุบัน (session)"** ที่ HLA §5 ระบุไว้เป็นส่วนหนึ่งของ entity นี้
> **ไม่ persist เป็น column** ในตารางนี้ — เป็นข้อมูล ephemeral ที่ผันผวนตลอดเวลา (คล้ายกับ flag read-only
> ของ `weekly_plan_entry` ในหัวข้อ 3.10 ที่ก็ไม่ persist เป็น column เช่นกัน — ดูหัวข้อ 5) และเป็นหน้าที่ของ
> กลไก session ที่ external identity boundary/session mechanism จัดการเอง (ดู HLA §6.4) ไม่ใช่ state
> ระดับ schema

### 3.2 `user_profile` ← User Profile

ข้อมูลร่างกาย/ประชากรศาสตร์พื้นฐานของผู้ใช้ — Feature: ONB-1/REQ-01

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_account_id` | `identifier` | ใช่ | FK → `user_account.id`, Unique (1:1) | สร้างขึ้นหลังผู้ใช้ผ่าน ONB-0 (มี User Account จริงแล้ว) และกรอกข้อมูล ONB-1 ครบเสมอ — ก่อนหน้านั้นแถวนี้ยังไม่มีอยู่ (ตรงกับ `GET /profile` ที่คืน `404` ใน `api-spec.md` §3.2 ถ้ายังไม่เคยทำ ONB-1) |
| `age` | `integer` | ใช่ | — | อายุ ณ ตอนกรอก |
| `sex` | `enum` | ใช่ | — | หญิง/ชาย (ตามสูตร Mifflin-St Jeor ที่มี 2 branch) |
| `weight_kg` | `decimal` | ใช่ | — | อัปเดตได้จาก manual entry หรือ INT-2 sync |
| `height_cm` | `decimal` | ใช่ | — | — |
| `activity_level` | `enum` | ใช่ | — | ใช้เป็น Activity Factor ในการคำนวณ TDEE |
| `tdee_kcal` | `decimal` | ใช่ | — | คำนวณจาก BMR (Mifflin-St Jeor) × Activity Factor — คำนวณใหม่ทุกครั้งที่ `weight_kg`/`height_cm`/`age`/`activity_level` เปลี่ยน |

### 3.3 `goal_selection` ← Goal Selection & Daily Calorie Target

เป้าหมายหลักปัจจุบันของผู้ใช้ — Feature: ONB-3/REQ-02

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | ความสัมพันธ์ 1:1 (เฉพาะเป้าหมาย**ปัจจุบัน** — ประวัติเป้าหมายเก่าไม่ persist ตาม HLA) |
| `goal_type` | `enum` | ใช่ | — | ลดน้ำหนัก / กระชับสัดส่วน / เพิ่มความอึด |
| `target_weight_kg` | `decimal` | บังคับเมื่อ `goal_type = ลดน้ำหนัก`, ไม่บังคับอื่น | — | ตาม decision ที่ resolve แล้ว 2026-08-28 |
| `daily_calorie_target_kcal` | `decimal` | ใช่ | — | **เป้าหมายแคลอรี่จากการออกกำลังกาย** — น้ำหนักตัว (kg) × ค่าคงที่ kcal/กก. ตามเป้าหมาย (ลดน้ำหนัก = 4.5, กระชับสัดส่วน = 3.0, เพิ่มความอึด = 5.5) **ไม่มี safety floor** (ไม่ใช่ตัวเลขเชิง diet) — เป็นค่าที่ REC-1/PLN-3/INT-1 ใช้คำนวณจริงในแอปวันนี้ (แก้คำอธิบายเดิมที่ผิด 2026-08-31 — เดิมเข้าใจผิดว่าเป็นค่า intake ที่ปรับ safety floor แล้ว) |
| `daily_intake_target_kcal` | `decimal` | ใช่ | — | **เป้าหมายแคลอรี่ที่ควรได้รับต่อวัน (intake, reinstated 2026-08-31)** — TDEE ± ค่าส่วนต่างตามเป้าหมาย (ลดน้ำหนัก = TDEE − 500, กระชับสัดส่วน = TDEE + 0, เพิ่มความอึด = TDEE + 300) ปรับขึ้นเป็น `SAFETY_FLOOR_MIN_KCAL` (implement เป็น 1,200 kcal) เมื่อค่าดิบต่ำกว่านั้น — เตรียมไว้สำหรับฟีเจอร์บันทึกอาหารในอนาคต **ยังไม่มี component ใดใช้คำนวณจริง ณ ปัจจุบัน** |
| `is_safety_floor_applied` | `boolean` | ใช่ | — | true ถ้า `daily_intake_target_kcal` ที่คำนวณได้ต่ำกว่า `SAFETY_FLOOR_MIN_KCAL` (1,200 kcal) และถูกปรับขึ้นเป็นค่า floor แทน — ใช้กับ `daily_intake_target_kcal` เท่านั้น (ไม่เกี่ยวกับ `daily_calorie_target_kcal`) คำนวณฝั่ง client แล้ว re-derive ซ้ำที่ server เป็นชั้นตรวจสอบที่สอง (ดูหัวข้อ 8.3) |

### 3.4 `equipment_selection` ← Equipment Profile

อุปกรณ์ที่ผู้ใช้มี (multi-select) — Feature: ONB-2/REQ-03

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | 1 profile มีได้หลายแถว (multi-select) |
| `equipment_type` | `enum` | ใช่ | — | ไม่มีอุปกรณ์ / ดัมเบล / ยิมครบชุด — เลือก "ไม่มีอุปกรณ์" ต้อง mutual-exclusive กับตัวอื่น (บังคับใช้ที่ application layer ดูหัวข้อ 5) |

### 3.5 `workout_session` ← Workout Session

การประกอบวิดีโอ 1 ครั้งออกกำลังกาย — Feature: REC-1, REC-4/REQ-04, REQ-07

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `started_at` | `datetime` | ใช่ | — | — |
| `actual_duration_minutes` | `decimal` | ไม่บังคับจนกว่าจะจบเซสชัน | — | อัปเดตตอน complete — ยังไม่ชัดว่ารวมเวลา warmup/cooldown หรือไม่ (ดูหัวข้อ 6) |
| `status` | `enum` | ใช่ | — | กำลังดำเนินการ / จบแล้ว / หยุดกลางคัน |
| `log_date` | `date` | ไม่บังคับจนกว่าจะจบเซสชัน (ใหม่ 2026-09-25) | — | วันที่ของ `daily_log` ที่ kcal ของ session นี้ถูกนำไปรวมด้วย — ตั้งค่าตอนจบเซสชัน (REC-2/PLN-3) เก็บไว้เพื่อให้ INT-3 (wearable reading ที่อาจมาซิงค์ทีหลัง ข้ามเที่ยงคืนได้) แก้ไข `daily_log` ของวันที่ถูกต้องเสมอ ไม่ใช่ "วันนี้" ของตอนซิงค์ — session ที่จบก่อน column นี้มีอยู่ (ก่อน 2026-09-25) ให้ fallback ไปใช้วันที่จาก `started_at` แทน |

### 3.6 `session_video` ← Video/Workout Content (ที่ใช้ในเซสชันหนึ่งๆ)

วิดีโอที่ประกอบเป็นเซสชัน (หลัก + warmup/cooldown ถ้ามี) — Feature: REC-1, REC-4/REQ-04, REQ-07

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `workout_session_id` | `identifier` | ใช่ | FK → `workout_session.id` | 1 session มีได้ 1-3 แถว (หลักเสมอ, warmup/cooldown ถ้าความเข้มข้นสูง) |
| `role` | `enum` | ใช่ | — | หลัก / วอร์มอัพ / คูลดาวน์ |
| `external_video_id` | `string` | ใช่ | — | อ้างอิงวิดีโอจริงจาก YouTube (external boundary — ดู HLA หัวข้อ 6.1) |
| `activity_type` | `enum` | ใช่ | — | คาร์ดิโอ/เวทเทรนนิ่ง/HIIT — ใช้เป็น input ของสูตร MET |
| `intensity` | `enum` | ใช่ | — | ต่ำ/กลาง/สูง — ตัดสินว่าต้องมี warmup/cooldown (role อื่น) หรือไม่ |
| `duration_minutes` | `decimal` | ใช่ | — | ระยะเวลาตามที่วิดีโอระบุ (ไม่ใช่เวลาที่ใช้จริง) |

### 3.7 `session_rejected_video` ← Workout Session (ส่วนขยาย: รายการที่ถูกปฏิเสธระหว่างสลับ)

Feature: REC-3/REQ-06 — เก็บแยกจาก `workout_session` เพื่อ normalize (แทนที่จะเป็น list ใน 1 column)

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `workout_session_id` | `identifier` | ใช่ | FK → `workout_session.id` | — |
| `external_video_id` | `string` | ใช่ | — | วิดีโอที่ถูกปฏิเสธ — ใช้กันไม่ให้ REC-3 แนะนำซ้ำในเซสชันเดียวกัน |
| `rejected_at` | `datetime` | ใช่ | — | — |

### 3.8 `actual_calorie_burn` ← Actual Calorie Burn

Feature: REC-2/REQ-05

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `workout_session_id` | `identifier` | ใช่ | FK → `workout_session.id`, 1:1 | — |
| `source` | `enum` | ใช่ | — | สูตร MET / ค่าจาก wearable |
| `met_value` | `decimal` | บังคับเมื่อ `source = สูตร MET` | — | ค้นจาก MET lookup table ตามประเภทกิจกรรม×ความเข้มข้น (ค่าจริงยังไม่ resolve เป็นทางการ — ดู log 2026-08-27) |
| `calculated_kcal` | `decimal` | ใช่ | — | ค่าสุดท้ายที่ใช้จริง (MET × น้ำหนัก × เวลา หรือค่าจาก wearable) |
| `wearable_reading_id` | `identifier` | บังคับเมื่อ `source = ค่าจาก wearable` | FK → `wearable_reading.id` | — |

### 3.9 `wearable_reading` ← Wearable Reading

Feature: INT-3/REQ-13

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `workout_session_id` | `identifier` | ใช่ | FK → `workout_session.id` | — |
| `platform` | `enum` | ใช่ | — | Apple Health / Google Health Connect |
| `calorie_value_kcal` | `decimal` | ใช่ | — | — |
| `recorded_at` | `datetime` | ใช่ | — | — |

### 3.10 `weekly_plan_entry` ← Weekly Plan / Calendar Entry

Feature: PLN-1/REQ-08

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `plan_date` | `date` | ใช่ | Unique ร่วมกับ `user_profile_id` | อยู่ใน fixed calendar week จันทร์-อาทิตย์ |
| `planned_activity_type` | `enum` | ไม่บังคับ | — | ปล่อยว่าง = ใช้ default (แนะนำอัตโนมัติจาก REC-1) |
| `is_default_auto` | `boolean` | ใช่ | — | true ถ้าไม่ได้กำหนดเอง |

> หมายเหตุ: flag "read-only" ของ PLN-1 **ไม่ persist เป็น column** — เป็นค่าที่คำนวณจาก
> `plan_date < วันนี้ AND มี daily_log ของวันเดียวกัน` เสมอ (ดูหัวข้อ 5)

### 3.11 `day_status` ← Day Status (Cheat/Rest Day marker)

Feature: PLN-2/REQ-09

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `status_date` | `date` | ใช่ | Unique ร่วมกับ `user_profile_id` | ทับ log ที่มีอยู่แล้วได้เฉพาะเมื่อ `status_date = วันนี้` (บังคับใช้ที่ application layer) |
| `is_cheat_rest` | `boolean` | ใช่ | — | — |
| `set_at` | `datetime` | ใช่ | — | ใช้ตรวจว่ายกเลิกได้ไหม (ต้องก่อนสิ้นวันของ `status_date`) |

### 3.12 `daily_log` ← Daily Log

Feature: PLN-3/REQ-10

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `log_date` | `date` | ใช่ | Unique ร่วมกับ `user_profile_id` | — |
| `minutes_exercised` | `decimal` | ใช่ | — | — |
| `accumulated_kcal` | `decimal` | ใช่ | — | จาก `actual_calorie_burn` ของเซสชันวันนั้น (ถ้ามี) |
| `completion_status` | `enum` | ใช่ | — | ครบเป้าหมาย / ไม่ครบเป้าหมาย — all-or-nothing เข้มงวด ไม่มีค่ากลาง (บังคับใช้ที่ application layer) |
| `source` | `enum` | ใช่ | — | จากเซสชันจริง (REC-2) / จาก Cheat-Rest override (PLN-2, "completed ชนะเสมอ") |

### 3.13 `streak_snapshot` ← Streak

Feature: PLN-4/REQ-09, REQ-10 — เก็บเป็น cache แยก (ตัดสินใจแล้ว 2026-08-28) แทนการคำนวณ on-demand ทุกครั้ง

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id`, 1:1 | — |
| `current_streak_days` | `integer` | ใช่ | — | จำนวนวันต่อเนื่องปัจจุบัน |
| `computed_at` | `datetime` | ใช่ | — | ต้อง sync ใหม่ทุกครั้งที่ `daily_log`/`day_status` ของผู้ใช้เปลี่ยน (บังคับใช้ที่ application layer — ดูหัวข้อ 5) |

### 3.14 `weight_record` ← Weight Record

Feature: INT-2/REQ-12

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `weight_kg` | `decimal` | ใช่ | — | — |
| `body_composition_note` | `string` | ไม่บังคับ | — | ข้อมูลองค์ประกอบร่างกายเพิ่มเติมจากตาชั่ง (ถ้ามี) |
| `recorded_at` | `datetime` | ใช่ | — | — |
| `source` | `enum` | ใช่ | — | กรอกเอง / ซิงค์จากตาชั่งอัจฉริยะ |

### 3.15 `weight_forecast_snapshot` ← Weight Goal / Forecast

Feature: INT-1/REQ-11 — เก็บเป็น cache แยก (ตัดสินใจแล้ว 2026-08-28), น้ำหนักเป้าหมายเก็บที่ `goal_selection`
อยู่แล้ว ตารางนี้เก็บเฉพาะผลการคำนวณ

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id`, 1:1 | — |
| `forecasted_goal_date` | `date` | ใช่ | — | — |
| `average_daily_deficit_kcal` | `decimal` | ใช่ | — | คำนวณจากประวัติ `daily_log` จริง (ไม่ใช่ค่าประมาณตอน onboarding) |
| `computed_at` | `datetime` | ใช่ | — | ควร recompute เมื่อมี `daily_log`/`weight_record` ใหม่ (ความถี่ที่แน่นอนยังไม่ระบุ — ดูหัวข้อ 6) |

### 3.16 `integration_connection` ← Integration Consent/Connection State

Feature: INT-2, INT-3/REQ-12, REQ-13

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id` | — |
| `integration_type` | `enum` | ใช่ | — | ตาชั่งอัจฉริยะ / wearable |
| `connection_status` | `enum` | ใช่ | — | ยังไม่เชื่อมต่อ / เชื่อมต่อแล้ว / ถอน consent แล้ว |
| `connected_at` | `datetime` | ไม่บังคับ | — | — |

### 3.17 `pairing_credential` ← Pairing Credential (ใหม่ 2026-08-30)

รหัสจับคู่อุปกรณ์ชั่วคราวที่ **Account & Session Management** (HLA §3.1) ออกให้ทำ identity handoff ไปยัง
**Integration Gateway** (HLA §3.8) ก่อนเริ่มกระบวนการจับคู่อุปกรณ์จริงของ INT-2/INT-3 (ดู HLA §4.5) —
Feature: INT-0/REQ-18 (precondition ทางเทคนิคร่วมของ INT-2/INT-3 — formalize เป็น Feature ID/REQ ของ
ตัวเองแล้ว 2026-08-30 รอบ 6 โดย `feature-journey-writer` แทนที่การอ้างอิงแบบ implicit precondition ของ
REQ-12/REQ-13 เดิม — ดู `backlog.md` § INT-0 และ `20260823-04-smart-integrations.md` § REQ-18)

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `code` | `string` | ใช่ | Unique เฉพาะช่วงที่ยังไม่หมดอายุ/ยังไม่ถูกใช้ (บังคับใช้ที่ application layer — ดูหัวข้อ 4) | รหัสจับคู่อุปกรณ์ 6 หลักที่แสดงบนหน้าเว็บให้ผู้ใช้กรอกบนไคลเอนต์ที่ไม่มีหน้าจอ auth ของตัวเอง (ตาม HLA §4.5) |
| `user_account_id` | `identifier` | ใช่ | FK → `user_account.id` | User Account เจ้าของรหัส (ผู้ที่ล็อกอินอยู่บนเว็บไคลเอนต์ตอนร้องขอ) |
| `expires_at` | `datetime` | ใช่ | — | เวลาหมดอายุ = เวลาที่ออกรหัส + 5 นาที (ตาม HLA §4.5/§5) |
| `created_at` | `datetime` | ใช่ | — | เวลาที่ออกรหัส |

> หมายเหตุ (แก้ไข 2026-08-30 รอบ 5 — reconcile กับโค้ดจริง): single-use enforcement ของตารางนี้**ไม่ใช้
> boolean flag แบบ `is_used`** — ออกแบบให้เป็น **delete-on-redeem**: แถวนี้ถูกลบทิ้งทันทีที่ redeem สำเร็จ
> 1 ครั้ง (ดูหัวข้อ 4 ข้อ 8) ตรงกับเจตนารมณ์ของ HLA §5 ("1 รายการต่อการร้องขอ 1 ครั้ง ... ใช้ครั้งเดียวแล้ว
> invalidate/หมดอายุอัตโนมัติ ไม่ persist ระยะยาว") พอดี — ผลข้างเคียงที่ตั้งใจยอมรับ: operation ที่ query
> ด้วย `code` หลัง redeem ไปแล้วจะพบว่า "ไม่มีแถวนี้อยู่" เหมือนกับรหัสที่ไม่เคยมีอยู่จริงเลย แยกความแตกต่างไม่
> ได้ (ดู `api-spec.md` §3.1 error case ของ `POST /auth/pairing-codes/redeem`) — เอกสารนี้ยังคงประกาศเป็น
> ตารางเชิงตรรกะตามปกติเพื่อความครบถ้วนของ ER model แต่ data retention/cleanup ของแถวที่หมดอายุแล้วแต่ไม่เคย
> ถูก redeem เลยยังเป็นจุดที่ยังไม่ได้ระบุ (ดูหัวข้อ 6 ข้อ 9-11)

> **เพิ่ม 2026-09-25 — 1 บัญชีมีรหัสจับคู่ที่ใช้งานได้ทีละ 1 รหัสเท่านั้น (ยืนยันกับผู้ใช้งานแล้ว, resolve
> จุดที่ยังไม่ได้ระบุเดิมข้อ 11)**: การขอรหัสใหม่ (`code` แถวใหม่) ต้องลบทุกแถวเดิมของ `user_account_id`
> เดียวกันที่ยังไม่หมดอายุ/ยังไม่ถูกใช้ทิ้งก่อนเสมอ (ลบทิ้งจริง ไม่ใช่แค่ทำเครื่องหมาย) — เหลือเฉพาะแถวล่าสุด
> ที่ใช้งานได้จริงต่อบัญชีหนึ่งๆ ณ เวลาใดเวลาหนึ่ง (ดูหัวข้อ 4 ข้อ 10 สำหรับกติกาเต็ม)

### 3.18 `today_recommendation_snapshot` ← Video/Workout Content (แคชผลการจับคู่วิดีโอของวันนี้, ใหม่ 2026-08-31)

แคชผลลัพธ์ล่าสุดของการจับคู่วิดีโอแนะนำประจำวัน (REC-1) ไว้ต่อผู้ใช้ 1 แถว เพื่อไม่ต้อง recompute ทุกครั้งที่
เปิด Dashboard ซ้ำในวันเดียวกัน — เป็น cache แบบ recompute-and-overwrite ตาม pattern เดียวกับ
`streak_snapshot` (หัวข้อ 3.13) และ `weight_forecast_snapshot` (หัวข้อ 3.15) ทุกประการ: เก็บเฉพาะค่าล่าสุด
ไม่ persist ประวัติการจับคู่เก่า — โครงสร้าง column ของวิดีโอที่เลือก derive มาจาก `session_video` (หัวข้อ
3.6) เพราะเป็น entity เดียวกัน (Video/Workout Content) เพียงแต่ยังไม่ผูกกับ `workout_session` ที่เริ่มไปแล้ว
จริง (ผู้ใช้อาจยังไม่กดเริ่มออกกำลังกายเลยก็ได้) — Feature: REC-1, REC-3/REQ-04, REQ-06

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `user_profile_id` | `identifier` | ใช่ | FK → `user_profile.id`, 1:1 | 1 profile มีแคชการแนะนำวิดีโอวันนี้ได้ 1 แถวเท่านั้น (ถูกทับด้วยค่าใหม่ทุกครั้งที่ recompute) |
| `computed_for_date` | `date` | ใช่ | — | วันที่ที่ผลการจับคู่นี้ถูกคำนวณไว้ — เทียบกับวันที่ปัจจุบันเพื่อตัดสินว่าต้อง recompute ใหม่หรือใช้ค่าเดิมต่อ (ถ้าไม่ตรงกับวันนี้ ถือว่า stale ต้อง recompute) |
| `external_video_id` | `string` | ใช่ | — | อ้างอิงวิดีโอจริงจาก YouTube ที่เพิ่งถูกเลือกล่าสุดของวันนี้ (external boundary — ดู HLA หัวข้อ 6.1), เหมือน `session_video.external_video_id` |
| `title` | `string` | ใช่ | — | ชื่อวิดีโอ — ต้องแสดงบน Dashboard ก่อนผู้ใช้กดเริ่มเซสชันจริง (ไม่มี column นี้ใน `session_video` เพราะที่นั่นแสดงหลังเริ่มเซสชันไปแล้ว ซึ่งไม่จำเป็นต้องมีชื่ออีก) |
| `duration_minutes` | `decimal` | ใช่ | — | ระยะเวลาตามที่วิดีโอระบุ (ไม่ใช่เวลาที่ใช้จริง) — เหมือน `session_video.duration_minutes` |
| `activity_type` | `enum` | ใช่ | — | คาร์ดิโอ/เวทเทรนนิ่ง/HIIT — เหมือน `session_video.activity_type` |
| `intensity` | `enum` | ใช่ | — | ต่ำ/กลาง/สูง — เหมือน `session_video.intensity`, ใช้ตัดสิน `includes_warmup_cooldown` ด้านล่าง |
| `estimated_kcal` | `decimal` | ใช่ | — | แคลอรี่โดยประมาณที่ REC-1 ใช้จับคู่กับเป้าหมายคงเหลือของวันนี้ — คนละค่ากับ `actual_calorie_burn.calculated_kcal` (หัวข้อ 3.8) ที่คำนวณจริงหลังจบเซสชัน |
| `includes_warmup_cooldown` | `boolean` | ใช่ | — | true ถ้า REC-4 ตัดสินว่าความเข้มข้นสูงพอต้องประกอบวอร์มอัพ/คูลดาวน์เมื่อผู้ใช้เริ่มเซสชันจริง (ผลลัพธ์จริงจะไปปรากฏเป็นแถว `session_video` เพิ่มเติมตอนนั้น) |

### 3.19 `today_recommendation_rejected_video` ← Video/Workout Content (ส่วนขยาย: รายการที่ถูกปฏิเสธระหว่างวัน, ใหม่ 2026-08-31)

Feature: REC-3/REQ-06 — เก็บแยกจาก `today_recommendation_snapshot` เพื่อ normalize (แทนที่จะเป็น list ใน 1
column) ตาม pattern เดียวกับที่ `session_rejected_video` (หัวข้อ 3.7) แยกจาก `workout_session` — **แต่เป็น
entity คนละตัวกับ `session_rejected_video` โดยตั้งใจ ไม่ใช่การรวมกัน**: ตารางนี้ scope อยู่ที่ "1 วัน" และ
สะสมทุกครั้งที่ผู้ใช้กดเปลี่ยนวิดีโอ (REC-3) ก่อนที่จะกดเริ่มเซสชันจริงด้วยซ้ำ ในขณะที่ `session_rejected_video`
scope อยู่ที่ "1 เซสชันที่เริ่มไปแล้ว" เท่านั้น — ทั้งสองไม่ทับซ้อนกันในเชิงเวลา (ตารางนี้หยุดสะสมทันทีที่ผู้ใช้
กดเริ่มเซสชันจริง จากนั้น `session_rejected_video` จึงเริ่มทำหน้าที่ต่อถ้ามีการสลับวิดีโออีกภายในเซสชันนั้น)

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `today_recommendation_snapshot_id` | `identifier` | ใช่ | FK → `today_recommendation_snapshot.id` | — |
| `external_video_id` | `string` | ใช่ | — | วิดีโอที่ถูกปฏิเสธระหว่างการเปลี่ยนวิดีโอ (REC-3) ของวันนั้น — ใช้กันไม่ให้การจับคู่ครั้งถัดไปในวันเดียวกันแนะนำซ้ำ |

> หมายเหตุ: ตารางนี้**ไม่มี column `rejected_at`** ต่างจาก `session_rejected_video` — เพราะรายการทั้งหมดถูก
> reset ทิ้งโดยธรรมชาติทุกครั้งที่ `today_recommendation_snapshot.computed_for_date` เปลี่ยนเป็นวันใหม่ (ทั้ง
> ตารางลูกนี้จึงมีอายุไม่เกิน 1 วันเสมอ) ลำดับเวลาภายในวันเดียวกันจึงไม่มีความหมายเชิงธุรกิจใดที่ต้องเก็บไว้

### 3.20 `pairing_redeem_rate_limit` (ส่วนขยายของกลไก enforcement ของ Pairing Credential, ใหม่ 2026-09-25)

ตัวนับความพยายามแลกรหัสจับคู่อุปกรณ์ (`POST /auth/pairing-codes/redeem`) ที่ผิดพลาดต่อ client IP หนึ่งๆ —
Feature: INT-0/REQ-18 (กติกา rate limit ยืนยันกับผู้ใช้งานแล้ว 2026-09-25)

> **หมายเหตุการ derive (ไม่ใช่ 1:1 กับ Conceptual Data Entity ของ HLA §5)**: ตารางนี้**ไม่ตรงกับ Conceptual
> Data Entity ใดใน HLA §5 โดยตรง** — เป็น **security/anti-abuse enforcement state** ล้วนๆ (คล้าย lockout
> counter ของการเข้าสู่ระบบทั่วไปที่ HLA เองก็ไม่เคยโมเดลเป็น data entity ที่ไหนในเอกสารเช่นกัน ไม่ใช่แค่
> ของกลไก pairing-code นี้) ไม่ใช่ "ข้อมูลหลักที่ระบบต้องรู้จัก" ตามนิยามขอบเขตของ HLA §5 เอง — แต่**ยัง
> trace กลับไปยัง Conceptual Component ที่มีอยู่แล้วได้เสมอ**: HLA §3.1 มอบหมายหน้าที่ "ตรวจสอบว่ารหัสถูกต้อง
> ไม่หมดอายุ ยังไม่ถูกใช้" (Flow 5/§4.5, โหนด Q5) ให้ **Account & Session Management** ไว้แล้ว ตารางนี้เป็น
> เพียงกลไก enforcement เสริมของหน้าที่เดิมนั้น (ป้องกันการ brute-force รหัส 6 หลัก) ไม่ใช่แนวคิดทางธุรกิจใหม่
> ที่ต้องมี component/entity ของตัวเอง — เทียบเคียงได้กับที่หัวข้อ 4/8.3 ของเอกสารนี้เคยออกแบบกติกา
> enforcement เพิ่มเติมเอง (เช่น referential existence validation, account deletion cascade) โดยไม่ต้องรอ
> HLA ระบุไว้ตรงๆ ก่อนมาแล้ว — **เป็นการตัดสินใจของ `api-db-spec-builder` เอง ไม่ใช่ทางเลือกเดียวที่เป็นไปได้**
> แนะนำให้ `architecture-builder` พิจารณาเติมประโยคสั้นๆ ใน HLA §7 (Security/Privacy) หรือปิด open point §8
> ข้อ 7 ในรอบถัดไปเพื่อให้ NFR coverage ของกลไกนี้ชัดเจนขึ้น (ไม่ใช่ blocker ของรอบนี้)

| Column | Logical Type | Required | Key | คำอธิบาย |
|---|---|---|---|---|
| `id` | `identifier` | ใช่ | PK | — |
| `client_ip_hash` | `string` | ใช่ | Unique (ใช้เป็นคีย์ค้นหาหลัก — ดูหัวข้อ 5) | ค่า hash ทางเดียวของ client IP ที่ส่งคำขอ redeem — **ห้ามเก็บ IP ดิบ** (privacy-by-design ตามเจตนารมณ์เดียวกับ NFR-04/NFR-11) |
| `failed_count` | `integer` | ใช่ | — | จำนวนครั้งที่กรอกรหัสผิด/หมดอายุ/ถูกใช้ไปแล้วติดต่อกันภายใน window ปัจจุบัน — ล็อกเมื่อถึง 5 |
| `window_started_at` | `datetime` | ใช่ | — | เวลาที่เริ่มนับ window ปัจจุบัน (15 นาที) — window ใหม่เริ่มนับใหม่เมื่อ window เดิมหมดอายุแล้วมีความพยายามผิดครั้งใหม่ |

> หมายเหตุ: แถวนี้ถูก**ลบทิ้งทันทีที่ redeem สำเร็จ 1 ครั้ง** (รีเซ็ตตัวนับของ client นั้น) — เป็น ephemeral
> state ที่ไม่ persist ระยะยาวเช่นเดียวกับ `pairing_credential` (หัวข้อ 3.17) แม้จะเป็นคนละตารางกัน

## 4. Relationships & Constraints (เชิงแนวคิด)

- **1 `user_account` → 1 `user_profile`** — `user_profile` ถูกสร้างขึ้น**หลัง** `user_account` เสมอ (หลัง
  ผ่าน ONB-0 แล้วกรอกข้อมูล ONB-1 เสร็จสมบูรณ์) ไม่ใช่พร้อมกัน — ระหว่างที่ผู้ใช้มีบัญชีแล้วแต่ยังไม่เคยทำ
  ONB-1 ให้เสร็จ จะมีแถว `user_account` อยู่โดยไม่มีแถว `user_profile` คู่กัน (สถานะนี้ปกติ ไม่ใช่ข้อผิดพลาด)
- **1 `user_profile` → หลาย `workout_session`/`weekly_plan_entry`/`day_status`/`daily_log`/
  `weight_record`/`integration_connection`** — ทุก entity หลักผูกกับผู้ใช้ 1 คนเสมอ
- **1 `user_profile` → 1 `goal_selection` (ปัจจุบัน), 1 `streak_snapshot`, 1 `weight_forecast_snapshot`,
  1 `today_recommendation_snapshot` (ใหม่ 2026-08-31)** — เก็บเฉพาะค่าล่าสุด/ปัจจุบัน ไม่ persist ประวัติ
  เป้าหมายเก่าหรือ snapshot ย้อนหลัง
- **`weekly_plan_entry`, `day_status`, `daily_log` ผูกกันด้วย `(user_profile_id, date)` ร่วมกัน** — ไม่ใช่
  FK ตรงถึงกัน (คนละ entity เชิงแนวคิด) แต่ระบบต้องอ่านทั้ง 3 ตารางประกอบกันเพื่อตัดสินสถานะของ 1 วันจริง
  (เช่น ตัดสิน read-only ของ `weekly_plan_entry`)
- **1 `user_account` → หลาย `pairing_credential` (ตามเวลา ไม่ใช่พร้อมกันเสมอไป, ใหม่ 2026-08-30)** — แต่ละ
  แถวใช้ได้ครั้งเดียว (single-use) และมีอายุจำกัด 5 นาที เจ้าของกติกานี้คือ **Account & Session Management**
  (HLA หัวข้อ 3.1)
- **`today_recommendation_rejected_video` กับ `session_rejected_video` เป็นคนละ entity โดยตั้งใจ (ใหม่
  2026-08-31)** — แม้ทั้งคู่เก็บ "รายการวิดีโอที่ถูกปฏิเสธ" เหมือนกัน แต่ scope ต่างกัน:
  `today_recommendation_rejected_video` ผูกกับ `today_recommendation_snapshot` (ทั้งวัน ก่อนเริ่มเซสชันจริง)
  ส่วน `session_rejected_video` ผูกกับ `workout_session` ที่เริ่มไปแล้ว (หัวข้อ 3.7) — ห้าม merge เป็นตาราง
  เดียวเพราะ lifecycle/FK ต่างกัน (ดูหัวข้อ 3.19 สำหรับเหตุผลเต็ม)
- **`pairing_credential` ไม่ได้อยู่ใต้ per-user isolation path แบบเดียวกับตารางอื่นทั้งหมดข้างต้น (ใหม่
  2026-08-30)** — ตารางอื่นทุกตัวถูกค้นหา/เข้าถึงผ่าน `user_profile_id` (หรือ `user_account_id` สำหรับ
  `user_account` เอง) เป็นหลักเสมอ แต่ `pairing_credential` ต้องถูกค้นหาด้วย `code` เป็นหลักตอน redeem
  (ก่อนที่จะรู้ด้วยซ้ำว่าเป็นของผู้ใช้คนไหน) — เป็นข้อเท็จจริงเชิงออกแบบที่ตั้งใจ (ตรงกับที่ `api-spec.md`
  §2 ประกาศให้ `POST /auth/pairing-codes/redeem` เป็น operation เดียวในเอกสารคู่กันที่ไม่ต้องยืนยันตัวตน
  ก่อนเรียก) ไม่ใช่ช่องโหว่ด้าน security model
- **กติกาที่ enforce ไม่ได้ที่ระดับ schema — เป็นหน้าที่ของ application/service layer เท่านั้น**:
  1. **Equipment mutual exclusion** (`equipment_selection`) — เลือก "ไม่มีอุปกรณ์" ต้อง deselect ตัวอื่น
     — เจ้าของ: **Personalization & Profile** component (HLA หัวข้อ 3.2)
  2. **Safety floor (reinstated 2026-08-31)** — `goal_selection.daily_intake_target_kcal` ต้องไม่ต่ำกว่า
     `SAFETY_FLOOR_MIN_KCAL` (implement เป็น 1,200 kcal) ถ้าค่าดิบต่ำกว่านั้นต้องปรับขึ้นเป็นค่า floor พร้อม
     ตั้ง `is_safety_floor_applied = true` — ใช้กับ `daily_intake_target_kcal` เท่านั้น
     (`daily_calorie_target_kcal` เป็นเป้าหมายเผาผลาญ ไม่มี safety floor) — คำนวณฝั่ง client ก่อน แล้ว
     re-derive ซ้ำที่ server เป็นชั้นตรวจสอบที่สอง — เจ้าของ: **Personalization & Profile**
  3. **All-or-nothing** (`daily_log.completion_status` ต้อง ≥100% เท่านั้นถึงเป็น "ครบเป้าหมาย" ไม่มีค่า
     กลาง) — เจ้าของ: **Logging & Streak**
  4. **PLN-1 read-only** (`weekly_plan_entry`/`day_status` ของวันในอดีตที่มี `daily_log` แล้ว ห้ามแก้ไข) —
     เจ้าของ: **Planner & Day-Status**
  5. **PLN-2 "วันนี้เท่านั้น"** (`day_status` ทับ `daily_log` ที่มีอยู่แล้วได้เฉพาะ `status_date = วันนี้`) —
     เจ้าของ: **Planner & Day-Status**
  6. **Streak/Forecast snapshot ต้อง sync ใหม่ทุกครั้งที่ต้นทางเปลี่ยน** (`streak_snapshot` เมื่อ
     `daily_log`/`day_status` เปลี่ยน, `weight_forecast_snapshot` เมื่อ `daily_log`/`weight_record`
     เปลี่ยน) — เจ้าของ: **Logging & Streak** และ **Insights & Forecast** ตามลำดับ — ไม่มีกลไก DB-level
     (เช่น trigger) ที่ระบุในเอกสารนี้ เพราะเป็นการผูก stack
  7. **Signup-method-conditional required fields** (`user_account.credential_reference` บังคับเฉพาะ
     `signup_method = email_password`, `user_account.external_provider_reference` บังคับเฉพาะ
     `signup_method = google/apple`) — เจ้าของ: **Account & Session Management** (HLA หัวข้อ 3.1)
  8. **Pairing code single-use + short-lived (ใหม่ 2026-08-30, แก้ไข implementation 2026-08-30 รอบ 5)**
     (แถว `pairing_credential` ต้องถูก**ลบทิ้งทันที**หลังแลกสำเร็จ 1 ครั้ง — delete-on-redeem แทนการตั้ง
     boolean flag เดิม, และแถวที่ `expires_at` ผ่านไปแล้วต้องปฏิเสธการแลกเสมอแม้ยังไม่เคยถูกลบ) — เจ้าของ:
     **Account & Session Management** (HLA หัวข้อ 3.1) — ยังไม่มี NFR ที่ระบุครอบคลุมกลไกนี้ตรงๆ (ดู HLA §8
     ข้อ 7)
  9. **Account deletion cascade (ใหม่ 2026-09-07, ตอบจุดที่ยังไม่ได้ระบุเดิมข้อ 6)** — เมื่อผู้ใช้ขอลบบัญชี
     (NFR-06) ต้องลบข้อมูลตามลำดับนี้เสมอ (ไม่มีกลไก cascade delete อัตโนมัติระดับ schema ให้ใช้ฟรี): (ก)
     ทุกแถวใน `workout_session` (รวม `session_video`/`session_rejected_video`/`actual_calorie_burn`/
     `wearable_reading` ที่ผูกกับแต่ละแถว), `weekly_plan_entry`, `day_status`, `daily_log`, `weight_record`
     — ที่มี `user_profile_id` ตรงกับผู้ใช้นี้ (ข) แถว `user_profile` เอง (รวม `goal_selection`,
     `equipment_selection`, `streak_snapshot`, `weight_forecast_snapshot`, `integration_connection`,
     `today_recommendation_snapshot` + `today_recommendation_rejected_video` ที่ผูกกับ profile นี้) (ค)
     แถว `user_account` เอง — เป็น **immediate hard-delete ทั้งหมด ไม่มี retention window** — เจ้าของ:
     **Account & Session Management** (HLA หัวข้อ 3.1) แม้จะต้องแตะตารางที่ component อื่นเป็นเจ้าของตามปกติ
     (เช่น `daily_log` ของ Logging & Streak) เพราะเป็นกลไก orchestration ระดับบัญชีที่ข้าม component — แถว
     `pairing_credential` ที่ยังผูกกับ `user_account_id` นี้อยู่ (ถ้ามี แถวที่ยังไม่หมดอายุ/ยังไม่ redeem ณ
     ตอนขอลบ) **ก็ถูกลบด้วยเช่นกัน** เป็นขั้นตอนแยกก่อนลบ `user_profile`/`user_account` (แก้ไข 2026-09-07 —
     เดิมเป็นข้อยกเว้นที่ไม่ถูกลบ ดูจุดที่ยังไม่ได้ระบุข้อ 12 ที่ resolve แล้วในหัวข้อ 6)
  10. **One live pairing code per account (ใหม่ 2026-09-25, ยืนยันกับผู้ใช้งานแล้ว)** — เมื่อมีการขอรหัสจับคู่
      ใหม่ (สร้างแถว `pairing_credential` ใหม่) ต้อง**ลบทุกแถวเดิมของ `user_account_id` เดียวกันที่ยังไม่
      หมดอายุ/ยังไม่ถูกใช้ทิ้งก่อนเสมอ** (ลบทิ้งจริง ไม่ใช่ทำเครื่องหมาย) — เหลือเฉพาะรหัสล่าสุดที่ใช้งานได้
      จริงต่อบัญชีหนึ่งๆ ป้องกันไม่ให้รหัสเก่าที่ผู้ใช้ลืมไว้ยังใช้ redeem ได้พร้อมกับรหัสใหม่ — เจ้าของ:
      **Account & Session Management**
  11. **Pairing redeem rate limiting (`pairing_redeem_rate_limit`, ใหม่ 2026-09-25, ยืนยันกับผู้ใช้งานแล้ว)**
      — กรอกรหัสผิด/หมดอายุ/ถูกใช้ไปแล้ว **5 ครั้งภายในหน้าต่างเวลา 15 นาที ต่อ `client_ip_hash` เดียวกัน**
      → ล็อกชั่วคราวจนกว่า window จะหมดอายุ (ปฏิเสธคำขอ**ก่อน**แม้แต่จะตรวจสอบ `pairing_credential.code` ที่
      ส่งมาด้วยซ้ำ — ป้องกันการ probe รหัสต่อขณะยังล็อกอยู่) และ redeem ที่**สำเร็จ**ต้องรีเซ็ต/ลบตัวนับของ
      client นั้นทันที — เจ้าของ: **Account & Session Management**
  12. **Wearable reading แก้ไข daily log ของ session ที่ปิดจบไปแล้วด้วยส่วนต่าง (delta) เท่านั้น (ใหม่
      2026-09-25, ยืนยันกับผู้ใช้งานแล้ว)** — ถ้า `wearable_reading` มาถึง**หลัง**session นั้นมี
      `actual_calorie_burn` (ปิดจบแล้ว) อยู่แล้ว ต้องแทนที่ค่า MET เดิมด้วยค่าจาก wearable เสมอ (wearable
      ชนะ MET ตาม REQ-13) และแก้ไข `daily_log` ของวันที่ `workout_session.log_date` ระบุ (ไม่ใช่ "วันนี้"
      ของตอนซิงค์) ด้วย**ส่วนต่างระหว่างค่าใหม่กับค่าเดิมที่ session นั้นเคยมีส่วนสมทบไว้แล้วเท่านั้น** — ไม่ใช่
      ค่าเต็มจำนวน เพื่อไม่ให้ re-sync ซ้ำนับแคลอรี่ซ้ำเมื่อวันนั้นมีหลาย session แล้วต้อง recompute สถานะ
      "ครบเป้าหมาย" (PLN-3) และ streak (PLN-4) ของวันนั้นใหม่ทันทีหลังแก้ไข — การ re-sync ซ้ำสำหรับ session
      เดิมทำได้เสมอ ไม่ถือเป็น error (เขียนทับ `wearable_reading` เดิมและคำนวณ delta ซ้ำทุกครั้ง) — เจ้าของ:
      **Integration Gateway** (เขียนค่า/คำนวณ delta) ร่วมกับ **Logging & Streak** (เจ้าของ logic completion
      status/streak ที่ถูกเรียกใช้ต่อ)

## 5. Query/Access Pattern Considerations (เชิงแนวคิด)

- **`daily_log` ค้นหาตาม `user_profile_id` + ช่วง `log_date`** เป็น pattern หลักที่ใช้ทั้งใน PLN-4
  (คำนวณ streak), INT-1 (คำนวณ deficit เฉลี่ย), และหน้า Log History — ควรออกแบบให้ค้นช่วงวันที่ได้เร็ว
- **`weekly_plan_entry`/`day_status` ค้นหาตาม `user_profile_id` + `plan_date`/`status_date` เดียว**
  เป็น pattern ที่เกิดทุกครั้งที่เปิดปฏิทิน — ต้องรองรับการรวม 3 ตาราง (`weekly_plan_entry`, `day_status`,
  `daily_log`) ของวันเดียวกันได้เร็ว เพราะ Daily Dashboard/Weekly Planner ต้องแสดงผลไม่หน่วง (NFR-01)
- **`session_video`/`session_rejected_video` ค้นหาตาม `workout_session_id`** เป็น pattern ที่เกิดตอน
  REC-3 (สลับวิดีโอ) เท่านั้น ความถี่ต่ำกว่า pattern ข้างต้น
- **`pairing_credential` ค้นหาตาม `code` (ใหม่ 2026-08-30)** — ไม่ใช่ `user_profile_id`/`user_account_id`
  เหมือนตารางอื่นทั้งหมดข้างต้น เป็น pattern เดียวที่เกิดตอน redeem — เกิดไม่บ่อยและมี TTL สั้น (5 นาที) จึง
  ไม่จำเป็นต้อง optimize เท่า pattern อื่นข้างต้น
- **`weight_record` ค้นหาตาม `user_profile_id` + ช่วง `recorded_at` (ยืนยัน 2026-08-31)** — pattern ที่
  INT-1 ใช้ทั้งดึง "น้ำหนักปัจจุบัน" (ล่าสุดรายการเดียว) และดึงประวัติทั้งหมดสำหรับกราฟแนวโน้มน้ำหนักบนหน้า
  Progress (`api-spec.md` § 3.7 `GET /insights/weight-records`) — ควรออกแบบให้ค้นช่วงเวลา/เรียงตามเวลาได้เร็ว
  เหมือน `daily_log` ข้างต้น
- **`pairing_redeem_rate_limit` ค้นหาตาม `client_ip_hash` เท่านั้น (ใหม่ 2026-09-25)** — pattern เดียวที่
  เกิดตอนแลกรหัสจับคู่อุปกรณ์ (ทุกครั้งที่มีคำขอ `POST /auth/pairing-codes/redeem` เข้ามา ไม่ว่าจะสำเร็จหรือ
  ไม่) ไม่ผูกกับ `user_profile_id`/`user_account_id` เหมือนตารางอื่นเลย (ไม่รู้ด้วยซ้ำว่าเป็นของผู้ใช้คนไหน
  จนกว่าจะ redeem สำเร็จ) — ต้องอ่าน/เขียนพร้อมกับการอ่าน/ลบ `pairing_credential` ในธุรกรรมเดียวกันเสมอ
  (ป้องกัน race ระหว่างคำขอพร้อมกันจาก client เดียวกัน)
- **`workout_session.log_date` + `daily_log` ค้นหาร่วมกันตอน INT-3 sync ย้อนหลัง (ใหม่ 2026-09-25)** —
  เมื่อ wearable reading มาถึงหลัง session ปิดจบไปแล้ว ต้องอ่าน `workout_session.log_date` ก่อนเพื่อรู้ว่า
  ต้องแก้ `daily_log` ของวันไหน (อาจไม่ใช่วันนี้ถ้า sync ข้ามเที่ยงคืน) แล้วจึงอ่าน/แก้ `daily_log` ของวันนั้น
  ในธุรกรรมเดียวกับการเขียน `wearable_reading`/`actual_calorie_burn`
- **`today_recommendation_snapshot`/`today_recommendation_rejected_video` ไม่มี pattern การ query อิสระ
  (ใหม่ 2026-08-31)** — อ่าน/เขียนพร้อมกับ 1 คำขอ recommendation ของวันนั้นเสมอ (`GET`/`swap` ใน `api-spec.md`
  §3.3) เข้าถึงด้วย `user_profile_id` เดียวเท่านั้น (ล่าสุด 1 แถวต่อผู้ใช้) ไม่มีการค้นหาข้ามวัน/ข้ามผู้ใช้เลย
  — เป็น pattern เดียวกับ `streak_snapshot`/`weight_forecast_snapshot` ข้างต้นที่ recompute แล้ว overwrite
  ทับของเดิมทุกครั้ง ไม่ persist ประวัติให้ query ย้อนหลัง

## 6. จุดที่ยังไม่ได้ระบุ / ควรยืนยันเพิ่มเติม

1. **`actual_calorie_burn.met_value`**: ค่า MET จริงต่อประเภทกิจกรรม×ความเข้มข้นยังไม่ resolve เป็นทางการ
   ใน `01-spec/` (ใช้ค่ามาตรฐานทั่วไปเป็นตัวอย่างใน test data เท่านั้น ตาม log 2026-08-27)
2. **`workout_session.actual_duration_minutes`**: ยังไม่ระบุว่ารวมเวลา warmup/cooldown หรือไม่ (REC-4
   open question) — กระทบว่า column นี้ควรแยกเป็น `main_duration_minutes` กับ
   `total_duration_minutes` หรือพอแค่ค่าเดียว
3. **`weight_forecast_snapshot.computed_at`**: ความถี่ที่ควร recompute (ทุกครั้งที่มี log ใหม่ / ทุกวัน /
   เมื่อผู้ใช้เปิดหน้า Insights) ยังไม่ระบุ
4. **`integration_connection`/`weight_record`**: ลำดับความสำคัญเมื่อข้อมูลชนกัน (ชั่งน้ำหนักหลายครั้งต่อวัน
   ควรเก็บทุกครั้งหรือ resolve เป็นค่าเดียว, wearable ต่างจาก MET มากควร flag อย่างไร) ยังไม่ระบุ
5. **Data retention**: ยังไม่ระบุว่าจะเก็บ `daily_log`/`weight_record` ประวัติย้อนหลังนานแค่ไหน (ผูกกับ
   NFR-06 data deletion)
6. ~~**`user_account` data retention**: ยังไม่ระบุว่าเมื่อผู้ใช้ขอลบบัญชี (NFR-06) ต้องลบแถว `user_account`
   ทันทีหรือ retain ไว้ระยะหนึ่งเพื่อวัตถุประสงค์ audit/PDPA (NFR-11)~~ — **resolved 2026-09-07**: ฟีเจอร์
   ลบบัญชีถูก implement จริงแล้ว (`apps/web/server/routes/account-session/deleteAccount.ts`,
   `DELETE /api/account`) เป็น **immediate hard-delete ทั้งหมด ไม่มี retention window/soft-delete** — ลบ
   ทุก subcollection ใต้ `users/{userId}` ก่อน (`dailyLogs`/`dayStatus`/`weeklyPlanEntries`/
   `weightRecords`/`workoutSessions`) แล้วลบ document `users/{userId}` เอง แล้วจึงลบ `user_account`
   (Firebase Auth account) เป็นลำดับสุดท้าย (ดูหัวข้อ 4 ข้อ 9 สำหรับลำดับเต็ม) — grounded ใน NFR-06 ที่มี
   อยู่แล้ว เป็นการตัดสินใจ implementation ที่ยืนยันแล้ว ไม่ใช่ open point อีกต่อไป (หมายเหตุ: คนละประเด็นกับ
   ข้อ 5 ข้างต้นซึ่งเป็นเรื่อง retention policy ระหว่างบัญชียังใช้งานอยู่ตามปกติ ไม่ใช่ตอนขอลบ — ข้อ 5 ยังไม่
   resolve)
7. **`user_account.credential_reference`**: รูปแบบ/วิธีตรวจสอบเชิงตรรกะยังไม่ระบุลึกกว่านี้โดยตั้งใจ (เป็น
   หน้าที่ของ auth provider ที่เลือกจริงตาม `tech-stack.md` ไม่ใช่การตัดสินใจของเอกสารนี้)
8. **บัญชี Google/Apple ที่อีเมลตรงกับบัญชีที่มีอยู่แล้วด้วยวิธีอื่น**: ยังไม่ระบุว่าควร merge เป็น
   `user_account` เดียวกันหรือปฏิเสธการสมัครซ้ำ (ตรงกับ open point เดียวกันใน `api-spec.md` §4 ข้อ 11)
9. ~~**`pairing_credential`**: ยังไม่มี REQ number formal สำหรับกลไกนี้~~ — **resolved 2026-08-30 รอบ
   6**: formalize เป็น Feature ID **INT-0** พร้อม business rule **REQ-18** แล้ว (ดู หัวข้อ 3.17 ด้านบน,
   `backlog.md` § INT-0 และ `20260823-04-smart-integrations.md` § REQ-18) — ไม่ใช่ open point อีกต่อไป
10. **`pairing_credential.code`**: ยังไม่ระบุว่าเก็บค่ารหัสจริง (plaintext) หรือค่า hash — เป็นหน้าที่ของ
    auth provider ที่เลือกจริงตาม `tech-stack.md` เช่นเดียวกับที่ข้อ 7 ข้างต้น (`user_account.credential_
    reference`) ระบุไว้แล้ว ไม่ใช่การตัดสินใจของเอกสารนี้
11. ~~**`pairing_credential`**: ยังไม่ระบุว่าอนุญาตให้มีแถว unused ที่ยังไม่หมดอายุมากกว่า 1 แถวต่อ
    `user_account_id` เดียวกันพร้อมกันหรือไม่~~ — **resolved 2026-09-25 (ยืนยันกับผู้ใช้งานแล้ว)**: **ไม่
    อนุญาต** — การขอรหัสใหม่ต้อง**ลบ**ทุกแถวเดิมของบัญชีเดียวกันที่ยังไม่หมดอายุ/ยังไม่ถูกใช้ทิ้งก่อนเสมอ
    (1 บัญชีมีรหัสที่ใช้งานได้ทีละ 1 รหัสเท่านั้น — ดูหัวข้อ 3.17/4 ข้อ 10) — ไม่ใช่ open point อีกต่อไป
    (ตรงกับ open point เดียวกันที่ resolve แล้วใน `api-spec.md` §4 ข้อ 13)
12. ~~**`pairing_credential` กับการลบบัญชี (ใหม่ 2026-09-07)**: เมื่อผู้ใช้ขอลบบัญชี แถว
    `pairing_credential` ที่ยังผูกกับ `user_account_id` นี้อยู่ (ถ้ามี ยังไม่หมดอายุ/ยังไม่ redeem ณ ตอน
    ขอลบ) ไม่ถูกลบตามไปด้วย — orphan risk ที่บรรเทาด้วยอายุการใช้งานสั้นอยู่แล้ว (5 นาที ตาม HLA §4.5/§5)
    แต่ยังไม่มีการตัดสินใจอย่างเป็นทางการว่าควรลบทันทีตอนขอลบบัญชีด้วยหรือปล่อยให้หมดอายุเองตามปกติ (ตรงกับ
    open point เดียวกันใน `api-spec.md` §4 ข้อ 15)~~ — **resolved 2026-09-07**: implementation เพิ่ม
    ขั้นตอนใหม่ก่อนลบ document ผู้ใช้ — query `pairingCodes` ที่ `uid == userId` แล้วลบทุกแถวที่พบ (ถ้ามี)
    ก่อนลบ document `users/{userId}` และก่อนลบ Firebase Auth account — ปิดช่องว่างที่รหัสจับคู่อุปกรณ์ที่ยัง
    ไม่หมดอายุ/ยังไม่ถูก redeem อาจตกค้างอยู่เกินอายุของบัญชีเจ้าของ ไม่ใช่ open point อีกต่อไป
13. ~~**Idempotency ของ `DELETE /account` (ใหม่ 2026-09-07)**: ยังไม่ระบุพฤติกรรมเมื่อเรียกซ้ำ/เรียกพร้อมกัน
    หลายครั้ง — implementation จริงไม่มี idempotency guard (ตรงกับ open point เดียวกันใน `api-spec.md` §4
    ข้อ 14)~~ — **resolved 2026-09-07**: implementation เพิ่ม try/catch รอบ `auth.deleteUser(userId)` แล้ว
    — error code `auth/user-not-found` (เช่นตอนเรียกซ้ำด้วย ID token เดิมหลังบัญชีถูกลบไปแล้ว) ถูก treat
    เป็นความสำเร็จ (ตกไปที่ `204` ปกติ) แทนที่จะปล่อยให้หลุดไปเป็น `500` generic — operation นี้จึง
    **idempotent**แล้ว ไม่ใช่ open point อีกต่อไป

## 7. ความสัมพันธ์กับเอกสารอื่น

- [High Level Architecture](high-level-architecture.md) — ทุกตาราง derive จาก Conceptual Data Entity
  (หัวข้อ 5) โดยตรง ยกเว้นที่ระบุเหตุผลไว้ในหัวข้อ 3
- [Product Backlog](../../01-requirements/backlog.md), [Requirement 4 epic + NFR](../../01-requirements/01-spec/index.md) —
  แหล่งที่มาของกติกาธุรกิจที่ผูกกับแต่ละตาราง
- [api-spec.md](api-spec.md) — operation ที่อ่าน/เขียนแต่ละตารางเหล่านี้ (คู่กัน)

## 8. ภาคผนวก: Stack Mapping

> **หัวข้อนี้เป็นข้อยกเว้นเดียวในเอกสารนี้ (นอกเหนือจาก logical data type) ที่มีชื่อเทคโนโลยีจริง**
> แหล่งที่มาและสิทธิ์แก้ไขจริงอยู่ที่ [tech-stack.md](tech-stack.md) เสมอ — หัวข้อ 1-7 ข้างต้นยังคง
> conceptual/logical ตามกติกาเดิมทุกประการ**ไม่เปลี่ยนแปลง** ถ้าทีมเปลี่ยน stack ในอนาคต ให้รัน
> `tech-stack-builder` ก่อน แล้วภาคผนวกนี้จะถูก sync ตามในการรัน `api-db-spec-builder` ครั้งถัดไป

> **อัปเดต 2026-08-29 (แนวทาง Hybrid — ยืนยันจากผู้ใช้)**: เนื่องจาก `tech-stack.md` เปลี่ยนจาก
> PostgreSQL/Supabase เป็น **Cloud Firestore** (NoSQL document database) ซึ่งไม่มี native FK/referential
> integrity เหมือน relational DB — ภาคผนวกนี้จึงขยายเกินกว่าการ mirror ตาราง type ธรรมดา (หัวข้อ 8.1)
> เพิ่มอีก 2 หัวข้อย่อยคือ **8.2 Table → Firestore Collection/Document Mapping** และ **8.3 FK/Constraint
> Enforcement Migration** เพื่อให้เป็นคำตอบที่ actionable ตามที่ `tech-stack.md` §7 ข้อ 1 ร้องขอ โดย
> **ไม่แตะเนื้อหาหลักหัวข้อ 1-7** (ER Diagram/ตาราง/logical type ยังคงเป็น relational model เดิมทุก
> ประการ เพื่อให้เอกสารนี้ยังใช้ซ้ำได้ถ้าทีมเปลี่ยน stack อีกในอนาคต) — เนื้อหา 8.2/8.3 เป็นการออกแบบเพิ่มเติม
> โดย `api-db-spec-builder` เอง (ไม่ใช่การ mirror ข้อความที่มีอยู่แล้วใน `tech-stack.md` แบบตรงๆ เหมือน 8.1
> เพราะ `tech-stack.md` §6.1 ยังเป็นแค่แนวทางเบื้องต้นระดับ component ไม่ได้ลงรายละเอียดระดับตาราง) —
> `tech-stack.md` ควรอัปเดต §6 ให้สอดคล้องกับรายละเอียดนี้ในการรัน `tech-stack-builder` ครั้งถัดไป (ไม่ใช่
> หน้าที่ของ skill นี้ที่จะแก้ `tech-stack.md` เอง)
>
> **อัปเดต 2026-08-29 (รอบ 3 — resolve mapping ของตาราง `user_account`)**: `tech-stack.md` §6.1 ขยาย
> mapping ของ Component "Account & Session Management" เสร็จสมบูรณ์แล้ว — sync มาไว้ที่หัวข้อ 8.2 ด้านล่าง
> (mechanical re-sync ล้วน ไม่ใช่การตัดสินใจใหม่) resolve ⚠️ placeholder เดิมของรอบ 2 ได้: `user_account`
> **ไม่ต้องมี Firestore document แยก** เพราะ field ทั้งหมดของมัน map ตรงกับ Firebase Auth's `UserRecord`
> เองครบถ้วน

> **อัปเดต 2026-08-30 (รอบ 5 — reconcile ตาม CLAUDE.md § "Docs/code drift")**: mechanical re-sync ทั้งหัวข้อ
> 8.1/8.2/8.3 ด้านล่างให้ตรงกับ `tech-stack.md` §6.1/§6.2/§6.3 ฉบับล่าสุด — ทุกจุดที่เคยเขียนว่า
> "Cloud Function" เปลี่ยนเป็น **"Express route handler"** (compute layer เปลี่ยนจาก Firebase Cloud
> Functions ไป Express.js บน **Google Cloud Run** ตั้งแต่ 2026-08-29 ในโค้ดจริง) และเพิ่มแถวใหม่สำหรับตาราง
> `pairing_credential` (หัวข้อ 3.17) ในหัวข้อ 8.2/8.3 ที่ยังไม่เคยมี mapping มาก่อนเลย — Database (Cloud
> Firestore เอง) **ไม่เปลี่ยนแปลง** เพราะยังเข้าถึงผ่าน Firebase Admin SDK ตัวเดียวกัน เพียงแค่เรียกจาก
> Express process แทน Cloud Functions runtime เท่านั้น ทั้งหมดนี้เป็น mechanical re-sync ล้วน (ข้อเท็จจริง
> ที่ตัดสินใจแล้วใน `tech-stack.md`) ไม่ใช่การตัดสินใจใหม่ในเอกสารนี้

> **อัปเดต 2026-08-31 (รอบ 9 — เพิ่ม mapping ของ `today_recommendation_snapshot`/
> `today_recommendation_rejected_video`)**: `tech-stack.md` §6.1 แถว **Content Recommendation** เพิ่ง
> reconcile เสร็จ ระบุรายละเอียด embed ครบแล้วว่าทั้ง 2 ตาราง (หัวข้อ 3.18/3.19 — เพิ่มไปในรอบ 8) รวมกัน
> เป็น field เดียว **`users/{userId}.todaysRecommendation`** (`computedFor`/`video`/`rejectedVideoIds`)
> เข้าเกณฑ์ embed แบบเดียวกับ `weightForecastSnapshot`/`streakSnapshot` (bounded, 1:1 กับผู้ใช้ เก็บเฉพาะ
> ค่าล่าสุด ไม่มี pattern query อิสระ) — เพิ่มแถวใหม่ในหัวข้อ 8.2/8.3 ด้านล่าง mechanical re-sync ล้วน
> (ข้อเท็จจริงที่ตัดสินใจแล้วใน `tech-stack.md`) ไม่แตะหัวข้อ 8.1 เพราะ logical type ทั้งหมดของ 2 ตารางนี้
> (`string`/`decimal`/`enum`/`boolean`/`date`/`identifier`) มีอยู่แล้วในตาราง mapping เดิมครบทุกชนิด

> **อัปเดต 2026-09-07 (เพิ่มแถวใหม่ในหัวข้อ 8.3 — ไม่ใช่ mechanical re-sync ทั้งหมด)**: เพิ่มแถวใหม่ใน
> หัวข้อ 8.3 สำหรับ account deletion cascade (`DELETE /account`, ใหม่ในหัวข้อ 3.1 ของ `api-spec.md`) —
> เนื้อหานี้เป็นการออกแบบเพิ่มเติมโดย `api-db-spec-builder` เอง (ตาม pattern เดียวกับที่หัวข้อ 8.2/8.3
> อนุญาตไว้ตั้งแต่ 2026-08-29) เพราะ `tech-stack.md` §6.1 แถว Account & Session Management ยังไม่ได้ระบุ
> operation นี้เลย — ควรนำกลับไปปรับ `tech-stack.md` ให้ตรงกันในการรัน `tech-stack-builder` ครั้งถัดไป —
> **ไม่แตะหัวข้อ 8.1/8.2** เพราะไม่มี logical type ใหม่หรือตารางใหม่เกิดขึ้น (ใช้ตารางเดิมที่มี mapping
> อยู่แล้วทั้งหมด)

> **อัปเดต 2026-09-25 (เพิ่มแถวใหม่ในหัวข้อ 8.2/8.3 — ไม่ใช่ mechanical re-sync ทั้งหมด เหมือน
> `pairing_credential`/account-deletion-cascade ก่อนหน้า)**: `tech-stack.md` §6.1/§6.2/§6.3 ยังไม่เคยกล่าวถึง
> rate limiting ของ pairing redeem, one-live-code-per-account, `workout_session.log_date`, หรือ wearable
> retroactive correction เลย — เนื้อหาที่เพิ่มด้านล่างเป็นการออกแบบเพิ่มเติมโดย `api-db-spec-builder` เอง
> (ตาม pattern ที่หัวข้อ 8.2/8.3 อนุญาตไว้ตั้งแต่ 2026-08-29) ไม่ใช่การ mirror ข้อความที่มีอยู่แล้ว —
> ควรนำกลับไปปรับ `tech-stack.md` §6 ให้ตรงกันในการรัน `tech-stack-builder` ครั้งถัดไป — **ไม่แตะหัวข้อ 8.1**
> เพราะ logical type ของ column ใหม่ทั้งหมด (`string`/`integer`/`datetime`/`date`) มีอยู่แล้วในตาราง mapping
> เดิมครบทุกชนิด

### 8.1 Logical Type → Firestore Field Type

มิเรอร์จาก [tech-stack.md § 6.2](tech-stack.md#62-database-schemamds-logical-type--firestore-field-type)
(อัปเดต 2026-08-30 — Database ไม่เปลี่ยน มีเพียงคอลัมน์ขวาที่เปลี่ยนคำจาก "Cloud Function" เป็น "Express
route" เพราะ compute layer เปลี่ยน):

| Logical Type | Firestore Field Type |
|---|---|
| `identifier` | auto-generated document ID (string) หรือ string field ที่เก็บ reference ไปยัง document อื่น (Firestore ไม่มี FK จริง — ต้อง validate ความถูกต้องที่ Express route) |
| `string` | `string` |
| `integer` | `number` (Firestore เก็บเป็น number เดียว ไม่แยก int/float — ต้อง validate ขอบเขต/ทศนิยมที่ Express route) |
| `decimal` | `number` |
| `boolean` | `boolean` |
| `date` | `Timestamp` (ตั้งเวลาเป็นเที่ยงคืนของวันนั้น) หรือ `string` รูปแบบ ISO-8601 |
| `datetime` | `Timestamp` |
| `enum` | `string` ที่ validate ค่าที่อนุญาตไว้ใน Express route (Firestore ไม่มี native enum/check constraint เหมือน PostgreSQL) |

### 8.2 Table → Firestore Collection/Document Mapping

เกณฑ์ที่ใช้ตัดสินระหว่าง **embedded field** (ฝังในเอกสารแม่) กับ **subcollection แยก**: ข้อมูลที่ (ก)
มีขอบเขตจำนวนจำกัดชัดเจน (bounded), (ข) มี relationship 1:1 หรือ multi-select เล็กๆ กับผู้ใช้/เซสชันเดียว,
และ (ค) แทบไม่มี pattern การ query อิสระแยกจากเอกสารแม่ → **embed**; ข้อมูลที่ (ก) เพิ่มจำนวนไม่มีขอบเขต
(unbounded, สะสมทุกวัน/ทุกเซสชัน) หรือ (ข) ต้องการ query/pagination อิสระ (เช่น ค้นตามช่วงวันที่) →
**subcollection แยก** (ป้องกัน document โตเกินขีดจำกัดขนาดของ Firestore ด้วย)

| ตารางเดิม (Logical) | Firestore Representation | เหตุผล |
|---|---|---|
| `user_account` | **ไม่มี Firestore collection/document แยก — Firebase Authentication จัดการ credential/session ทั้งหมดเอง** ทุก column ของตารางนี้ map ตรงกับ Firebase Auth's `UserRecord` ครบทุก field: `id` = Firebase Auth UID (`uid`) — ค่าเดียวกับที่ `users/{userId}` ของ `user_profile` (แถวถัดไป) ใช้เป็น document ID อยู่แล้ว จึงไม่ต้องเก็บ FK `user_profile.user_account_id` เป็น field แยกใน Firestore เลย (identity เดียวกันคือ key เดียวกัน); `signup_method` derive จาก `UserRecord.providerData[0].providerId` (`password`/`google.com`/`apple.com`) ไม่ persist ซ้ำที่ไหน; `email` = `UserRecord.email`; `credential_reference` ไม่มี field ให้เข้าถึงแม้ผ่าน Admin SDK เพราะ Firebase Auth เก็บ password hash ไว้ภายในเองทั้งหมด (ตรงกับเจตนา "ไม่ระบุวิธีจัดเก็บ/เข้ารหัส" ของหัวข้อ 3.1 พอดี); `external_provider_reference` = `UserRecord.providerData[0].uid`; `created_at` = `UserRecord.metadata.creationTime`; "สถานะเข้าสู่ระบบปัจจุบัน (session)" = Firebase Auth ID Token/Refresh Token ที่เก็บ persistence เองฝั่ง client — ไม่มี server-side session store ให้ query | field ทั้งหมดอ่านได้จาก Express route ผ่าน Firebase Admin SDK (`admin.auth().getUser(uid)`) เท่านั้น (client SDK เข้าถึงได้เฉพาะ `auth.currentUser` ของตัวเอง) — resolve แล้วตาม `tech-stack.md` §6.1 (2026-08-29, compute layer อัปเดตเป็น Express.js 2026-08-30) ไม่มีงานค้างส่วนนี้อีก |
| `user_profile` | Top-level collection `users`, document ID = Firebase Auth UID (`users/{userId}`) — field `age`/`sex`/`weightKg`/`heightCm`/`activityLevel`/`tdeeKcal` อยู่ในตัว document โดยตรง | เอกสารเดียวต่อผู้ใช้ 1 คน อ่านพร้อมกันบ่อยที่สุด (แทบทุกหน้าจอ) เป็น root ที่ subcollection อื่นผูกสิทธิ์ผ่าน Firestore Security Rule ได้ตรงไปตรงมาที่สุด |
| `goal_selection` | Embedded map field `goalSelection` ภายใน `users/{userId}` | 1:1 กับ user, เก็บเฉพาะค่าปัจจุบัน (ไม่มีประวัติ ตาม HLA §5) อ่านพร้อมโปรไฟล์แทบทุกครั้ง (Dashboard/Planner) — embed ลดจำนวน read ต่อครั้ง |
| `equipment_selection` | Embedded array field `equipmentTypes: string[]` ภายใน `users/{userId}` | multi-select แต่ bounded ชัดเจน (สูงสุด 3 ค่าตาม ONB-2) ไม่มี pattern query แยกจากโปรไฟล์ |
| `workout_session` | Subcollection `users/{userId}/workoutSessions/{sessionId}` — field `logDate` (ใหม่ 2026-09-25) เก็บ ISO date ของ `daily_log` ที่ kcal ของ session นี้ถูกรวมด้วย ตั้งค่าตอนจบเซสชัน | จำนวนไม่จำกัด เพิ่มทุกครั้งที่ออกกำลังกาย ต้อง query อิสระ (ประวัติ session) — embed ในเอกสาร user จะทำให้เอกสารโตไม่มีขอบเขตและเสี่ยงชนขีดจำกัดขนาด document — `logDate` จำเป็นเพราะ wearable reading (INT-3) อาจมาซิงค์ทีหลังข้ามเที่ยงคืนได้ ต้องรู้ว่าแก้ `dailyLogs/{date}` ไหน |
| `session_video` | Embedded array field `sessionVideos: []` ภายใน document `workoutSessions/{sessionId}` เดียวกัน | 1 session มีแค่ 1-3 แถว (หลัก+วอร์มอัพ/คูลดาวน์) เขียนครั้งเดียวตอนสร้าง session ไม่มี pattern query แยก |
| `session_rejected_video` | Embedded array field `rejectedVideoIds: []` (แต่ละรายการเป็น map `{externalVideoId, rejectedAt}`) ภายใน document เดียวกัน | ใช้เฉพาะระหว่าง REC-3 ของ session เดียวกันเท่านั้น ไม่มี pattern query ข้าม session |
| `actual_calorie_burn` | Embedded map field `actualCalorieBurn` ภายใน document เดียวกัน (เขียนครั้งเดียวตอนจบ/หยุดเซสชันโดย Express route `sessionComplete` handler) | ความสัมพันธ์ 1:1 กับ session ไม่มี pattern query อิสระ อ่านพร้อม session เสมอ |
| `wearable_reading` | Embedded map field `wearableReading` ภายใน document เดียวกัน (เขียนได้ทั้งก่อน/หลัง `sessionComplete` ตามลำดับที่ INT-3 มาถึงจริง) | 1:1 กับ session — ถ้ามาถึงก่อน complete ให้เขียน field นี้ก่อน แล้ว `sessionComplete` อ่านมาใช้แทนค่าประมาณ MET ตามที่ HLA Flow 2/5 ระบุ |
| `weekly_plan_entry` | Subcollection `users/{userId}/weeklyPlanEntries/{date}` (document ID = ISO date เช่น `2026-08-31`) | จำนวนไม่จำกัด (สะสมทุกสัปดาห์) — ใช้ document ID = date ให้ดึงด้วย `get()` ตรงได้เร็วโดยไม่ต้อง query แยก |
| `day_status` | Subcollection `users/{userId}/dayStatus/{date}` (document ID = ISO date) | ผูกกับวันที่เดียวกับ `weekly_plan_entry`/`daily_log` — ใช้ document ID ตรงกันเพื่อให้ Express route อ่าน 3 เอกสารของวันเดียวกันพร้อมกันได้ง่าย (ตามที่หัวข้อ 4/5 เดิมระบุว่าต้องอ่านทั้ง 3 ตารางประกอบกัน) |
| `daily_log` | Subcollection `users/{userId}/dailyLogs/{date}` (document ID = ISO date) | จำนวนไม่จำกัด ต้อง query ช่วงวันที่บ่อยที่สุด (streak, forecast, log history ตามหัวข้อ 5 เดิม) — document ID = date ทำให้ query แบบ range ตรงไปตรงมา |
| `streak_snapshot` | Embedded map field `streakSnapshot` ภายใน `users/{userId}` | 1:1 กับ user เก็บค่าล่าสุดค่าเดียว อ่านพร้อม Dashboard ทุกครั้งตาม NFR-01 — embed ลด read เพิ่ม |
| `weight_record` | Subcollection `users/{userId}/weightRecords/{recordId}` | จำนวนไม่จำกัด (ทุกครั้งที่ชั่ง/กรอกเอง) ต้อง query ช่วงเวลา (คำนวณ TDEE ใหม่ + forecast) |
| `weight_forecast_snapshot` | Embedded map field `weightForecastSnapshot` ภายใน `users/{userId}` | 1:1 กับ user เก็บค่าล่าสุดค่าเดียว อ่านพร้อมหน้า Insights |
| `integration_connection` | Embedded map field `integrationConnections: { smartScale: {...}, wearable: {...} }` ภายใน `users/{userId}` | ชุดข้อมูลเล็ก bounded ชัดเจน (2 ประเภทตายตัวตาม INT-2/INT-3 ของ backlog ปัจจุบัน) อ่านพร้อมโปรไฟล์เพื่อตัดสิน UI ปุ่มเชื่อมต่อ/ตัดการเชื่อมต่อ |
| `pairing_credential` (ใหม่ 2026-08-30 รอบ 5) | **Top-level collection `pairingCodes/{code}`** (document ID = ตัวรหัส 6 หลักเอง — **ไม่ใช่** subcollection ใต้ `users/{userId}` เหมือนตารางอื่นทั้งหมดข้างต้น) เก็บ field `uid` (= `user_account_id`), `createdAt`, `expiresAt` เท่านั้น — **ไม่มี field เทียบเท่า `is_used`** | query หลักคือค้นด้วย `code` ก่อนรู้ด้วยซ้ำว่าเป็นของผู้ใช้คนไหน (ตรงกับหัวข้อ 4/5 เดิม) จึงต้องเป็น top-level collection แยก ไม่ใช่ subcollection ของ user ใดคนหนึ่ง; single-use enforce ด้วย **delete-on-redeem** (`ref.delete()` ทันทีหลัง redeem สำเร็จ) แทนการตั้ง boolean flag — ผลคือไม่มี field ให้ persist สถานะ "ใช้แล้ว" เลย เพราะแถวหายไปพร้อมกับการ redeem สำเร็จ (ดูหัวข้อ 8.3 แถวสุดท้ายสำหรับ enforcement เต็มรูปแบบ) |
| `today_recommendation_snapshot` (ใหม่ 2026-08-31 รอบ 8, mapping เพิ่ม 2026-08-31 รอบ 9) | Embedded map field **`todaysRecommendation`** ภายใน `users/{userId}` เดียวกับ `streakSnapshot`/`weightForecastSnapshot` — sub-field `computedFor` (ISO date ที่คำนวณล่าสุด, เทียบกับ `computed_for_date`) และ `video` (map ผลลัพธ์ที่เลือก: `externalVideoId`/`title`/`durationMinutes`/`activityType`/`intensity`/`estimatedKcal`/`includesWarmupCooldown`) | 1:1 กับ user เก็บเฉพาะค่าล่าสุด ไม่ persist ประวัติการจับคู่เก่า (เหมือน `streak_snapshot`/`weight_forecast_snapshot` ทุกประการ) และไม่มี pattern query อิสระแยกจากโปรไฟล์ (ดูหัวข้อ 5 เดิม) จึง embed แทนที่จะเป็น top-level/subcollection ตาม `tech-stack.md` §6.1 แถว Content Recommendation |
| `today_recommendation_rejected_video` (ใหม่ 2026-08-31 รอบ 8, mapping เพิ่ม 2026-08-31 รอบ 9) | Embedded array field **`rejectedVideoIds: string[]`** ภายใน field `todaysRecommendation` เดียวกันข้างต้น (เก็บเฉพาะ `externalVideoId` — **ไม่มี field เทียบเท่า `rejected_at`** ตรงกับที่หัวข้อ 3.19 ระบุไว้แล้วว่าตารางนี้ไม่มี column เวลา) | สะสมทุกครั้งที่ REC-3 ปฏิเสธวิดีโอก่อนเริ่มเซสชันจริงของวันนั้น แต่ bounded ต่อวัน (reset ทันทีที่ `computedFor` เปลี่ยนเป็นวันใหม่ ตามหัวข้อ 3.19) และไม่มี pattern query อิสระ — embed รวมกับ field เดียวกับ snapshot ข้างต้นแทนที่จะเป็น subcollection แยก (ต่างจาก `session_rejected_video` ที่ embed เป็น array ของตัวเองในอีก parent document เพราะ scope คนละระดับ — ดูหัวข้อ 4) |
| `pairing_redeem_rate_limit` (ใหม่ 2026-09-25 — หัวข้อ 3.20) | **Top-level collection `pairingRedeemAttempts/{sha256(ip)}`** (document ID = SHA-256 hash ของ client IP — **ไม่ใช่** subcollection ใต้ `users/{userId}` เหมือนตารางส่วนใหญ่ และ**ไม่เก็บ IP ดิบเลย**) เก็บ field `failedCount`/`windowStartedAt` เท่านั้น | query หลักคือค้นด้วย hash ของ client IP ก่อนรู้ด้วยซ้ำว่าเป็นของผู้ใช้คนไหน (เหมือน `pairingCodes` แถวบน) จึงต้องเป็น top-level collection แยก อ่าน/เขียนในธุรกรรมเดียวกับ `pairingCodes/{code}` เพื่อกัน race — ลบทิ้งทันทีที่ redeem สำเร็จ (รีเซ็ตตัวนับ) |

⚠️ ตารางนี้เป็นการออกแบบที่ละเอียดกว่า `tech-stack.md` §6.1 ปัจจุบัน (ซึ่งระบุแค่ชื่อ collection ระดับ
component คร่าวๆ) — ยึดชื่อ collection ที่ `tech-stack.md` §6.1 ตั้งไว้แล้วเป็นหลัก (`workoutSessions`
เทียบเท่า, `weeklyPlanEntries`/`dayStatus`/`dailyLogs`/`weightForecastSnapshot`/`pairingCodes` ตรงชื่อเดิม)
แล้วเพิ่มรายละเอียดว่า nest อยู่ใต้ `users/{userId}` (ยกเว้น `pairingCodes` ที่เป็น top-level ตามที่ระบุ
ข้างต้น) และตารางไหนควร embed แทน — ควรนำกลับไปปรับ `tech-stack.md` §6.1 ให้ตรงกันในการรัน
`tech-stack-builder` ครั้งถัดไป

### 8.3 FK / Constraint Enforcement Migration (ย้ายจาก schema-level ไป Express Route)

> **อัปเดต 2026-08-30 (รอบ 5)**: หัวข้อนี้ทั้งหมด mechanical re-sync จาก "Cloud Function" เป็น **"Express
> route handler"** (compute layer เปลี่ยนจาก Firebase Cloud Functions ไป Express.js บน Google Cloud Run
> ตั้งแต่ 2026-08-29 ในโค้ดจริง — ดู `tech-stack.md` §6) และเพิ่มแถวใหม่สำหรับการ enforce single-use ของ
> `pairing_credential` (แถวสุดท้าย) ที่ยังไม่เคยมีมาก่อน

> **อัปเดต 2026-08-31 (รอบ 9)**: เพิ่มแถวใหม่สำหรับ recompute-on-cache-miss ของ `todaysRecommendation`
> (`today_recommendation_snapshot`/`today_recommendation_rejected_video` หัวข้อ 3.18/3.19) ที่ยังไม่เคยมี
> mapping มาก่อนเลย — mechanical re-sync ตาม `tech-stack.md` §6.1 แถว Content Recommendation ฉบับล่าสุด

> **อัปเดต 2026-09-25 (รอบ 13 — ไม่ใช่ mechanical re-sync)**: เพิ่มแถวใหม่ 3 แถวสำหรับ one-live-code-per-
> account, pairing redeem rate limiting, และ wearable retroactive correction (ดูหัวข้อ 4 ข้อ 10-12) — เป็น
> การออกแบบเพิ่มเติมโดย `api-db-spec-builder` เอง เพราะ `tech-stack.md` §6.1 ยังไม่เคยระบุ 3 เรื่องนี้เลย
> ควรนำกลับไปปรับให้ตรงกันในการรัน `tech-stack-builder` ครั้งถัดไป

Firestore ไม่มี FK/CHECK constraint ใดๆ เลย — ต่างจาก relational DB ที่อย่างน้อยยังมี FK บังคับการมีอยู่
ของ parent row ให้ฟรี ตารางด้านล่างขยายจากหัวข้อ 4 (Relationships & Constraints) เดิม โดยระบุว่ากติกาแต่ละ
ข้อควรถูก enforce ที่ Express route ตัวไหน (อ้างชื่อ/path จาก `tech-stack.md` §6.1/§6.3 ที่มีอยู่แล้วเมื่อมี
ชื่อทางการ — ไม่มีให้อ้างอิง operation จาก `api-spec.md` แทนโดยไม่เดาชื่อ route เอง):

| กติกาเดิม (จากหัวข้อ 4) | สถานะใน Firestore | Express Route ที่ต้อง enforce | Component เจ้าของ (HLA §3) |
|---|---|---|---|
| Equipment mutual exclusion (`equipment_selection`) | เก็บเป็น `equipmentTypes` array embedded — Firestore ไม่มี constraint ใดบังคับความสัมพันธ์ระหว่างค่าในกลุ่ม | Express route `PUT /api/profile/equipment` (`apps/web/server/routes/personalization-profile/index.ts` ตาม tech-stack.md §6.1) | Personalization & Profile |
| Safety floor (reinstated 2026-08-31 — `goal_selection.daily_intake_target_kcal` ≥ `SAFETY_FLOOR_MIN_KCAL` = 1,200 kcal) | เก็บใน `goalSelection` embedded map — ไม่มี CHECK constraint | Express route `PUT /api/profile/goal` (`apps/web/server/routes/personalization-profile/index.ts`) — คำนวณ `isSafetyFloorApplied` ซ้ำฝั่ง server จาก `dailyIntakeTargetKcal` ที่ client ส่งมา (`isSafetyFloorApplied = dailyIntakeTargetKcal <= SAFETY_FLOOR_MIN_KCAL`) เป็นชั้นตรวจสอบที่สอง ไม่เชื่อ flag จาก client เพียงอย่างเดียว — ไม่ครอบคลุม `daily_calorie_target_kcal` (เป้าหมายเผาผลาญ ไม่มี safety floor) | Personalization & Profile |
| All-or-nothing (`daily_log.completion_status` ≥100% เท่านั้น ไม่มีค่ากลาง) | เขียนลง `dailyLogs/{date}` โดยตรง ไม่มี CHECK constraint ใดๆ | Express route ที่เขียน `dailyLogs` (`apps/web/server/routes/exertion-calorie/index.ts`'s `POST /api/workouts/sessions/{sessionId}/complete` และ `apps/web/server/routes/planner-day-status/index.ts`'s cheat-rest handler ตาม tech-stack.md §6.1 "Logging & Streak" — **ไม่มี Firestore trigger อัตโนมัติแล้ว** ต้องเรียก validate ตรงในแต่ละ route ที่เขียน) | Logging & Streak |
| PLN-1 read-only (วันในอดีตที่มี `daily_log` แล้ว ห้ามแก้ `weekly_plan_entry`) | ต้องอ่าน `dailyLogs/{date}` ก่อนอนุญาตเขียน `weeklyPlanEntries/{date}` เอง — ไม่มีกลไกอัตโนมัติใดๆ (แม้ตอนเป็น relational ก็ต้อง enforce ที่ application layer อยู่แล้วตามหัวข้อ 4 เดิม ไม่ใช่เรื่องใหม่จาก Firestore) | Express route `PUT /api/planner/days/{date}` (`apps/web/server/routes/planner-day-status/index.ts` ตาม tech-stack.md §6.1 "Planner & Day-Status") | Planner & Day-Status |
| PLN-2 "วันนี้เท่านั้น" (ทับ `daily_log` ที่มีอยู่แล้วได้เฉพาะ `status_date` = วันนี้) | ต้องอ่าน `dailyLogs/{date}` ก่อนเขียน `dayStatus/{date}` | Express route `POST /api/planner/days/{date}/cheat-rest` (ไฟล์เดียวกันข้างต้น `apps/web/server/routes/planner-day-status/index.ts`) | Planner & Day-Status |
| Streak/Forecast snapshot ต้อง sync ใหม่ทุกครั้งที่ต้นทางเปลี่ยน | `streakSnapshot`/`weightForecastSnapshot` เป็น embedded field ใน `users/{userId}` — ไม่มี materialized view/trigger ของ DB ให้ใช้ฟรีเหมือนที่หัวข้อ 4 เดิมตั้งข้อสังเกตไว้แล้วว่าไม่มีแม้ตอนเป็น relational | **เปลี่ยนสำคัญ (2026-08-30)**: ไม่มี Firestore `onWrite` trigger อัตโนมัติอีกต่อไป (Express ไม่มี event-driven infrastructure แบบ Cloud Functions ให้ใช้ฟรี) — เปลี่ยนเป็นฟังก์ชันธรรมดา `recomputeStreak(userId)` (`apps/web/server/routes/logging-streak/recomputeStreak.ts`) ที่ทุก route ซึ่งเขียน `dailyLogs`/`dayStatus` (`exertion-calorie`, `planner-day-status`) ต้อง `import` แล้วเรียกเองโดยตรงหลังเขียนเสร็จ; forecast recompute ผ่าน Express route `GET /api/insights/forecast` (`apps/web/server/routes/insights-forecast/index.ts`) | Logging & Streak / Insights & Forecast |
| **(ใหม่ — เกิดจาก Firestore ไม่มี FK เลย ไม่ใช่แค่ constraint ทางธุรกิจ)** Referential existence validation: ทุก field ที่เคยเป็น FK ในหัวข้อ 3 (เช่น `workout_session_id` ที่ wearable reading เดิมอ้างถึง) ต้องมีการตรวจสอบว่า document ปลายทางมีอยู่จริงและเป็นของผู้ใช้คนเดียวกัน ก่อนเขียนเสมอ | ส่วนใหญ่ถูกกำจัดไปแล้วด้วยการ embed (8.2) — ที่เหลือคือทุกครั้งที่ client ส่ง id ของ document อื่นมาใน request (เช่น `sessionId` ใน `POST /integrations/wearable/readings`) | Helper กลาง `assertDocExists()`/`NotFoundError` (`apps/web/server/assertDocExists.ts`) ที่ทุก Express route ที่รับ id อ้างอิงจาก client เรียกใช้ซ้ำ (แทนที่แนวคิดเดิมที่ให้แต่ละ Cloud Function `get()` เองแยกกัน — ดู tech-stack.md §6.1 สำหรับรายละเอียด) | เจ้าของแต่ละ Express route ตาม operation นั้น (แปรผันตาม component) |
| **(ใหม่ 2026-08-29)** Signup-method-conditional required fields (`user_account.credential_reference`/`external_provider_reference` ต้องกรอกตาม `signup_method`) | ไม่มี Firestore representation เลย (resolve แล้วในหัวข้อ 8.2 — `user_account` ไม่มี document แยก) — Firebase Authentication เองบังคับความสัมพันธ์นี้โดยธรรมชาติของแต่ละ client SDK call: `createUserWithEmailAndPassword`/`signInWithEmailAndPassword` เท่านั้นที่ต้องมีรหัสผ่าน (→ มี `providerData` แบบ `password`) ส่วน `signInWithCredential` (Google/Apple) กำหนด `providerData[0].uid` ให้อัตโนมัติเสมอ ไม่มีทางเรียกผิดชนิดได้จาก client SDK — ไม่มี CHECK constraint แบบ schema-level ให้ใช้ฟรีเหมือนเดิม แต่ก็ไม่ต้องมี Express route มาบังคับเพิ่มเช่นกัน | ไม่ต้องมี Express route (client SDK แต่ละตัวบังคับเอง — ดู `tech-stack.md` §6.3.1) — ยกเว้น `POST /api/auth/forgot-password` ที่มี Express route แยกต่างหาก (`apps/web/server/routes/account-session/forgotPassword.ts`) เพื่อ enforce เงื่อนไขอื่น (ดูหัวข้อ 3.1/`api-spec.md` §3.1) | Account & Session Management |
| **(ใหม่ 2026-08-30 รอบ 5)** Pairing code single-use + short-lived (`pairing_credential` ต้องถูกลบทิ้งทันทีหลัง redeem สำเร็จ, ปฏิเสธการแลกถ้า `expires_at` ผ่านไปแล้ว) | Top-level document `pairingCodes/{code}` (ดูหัวข้อ 8.2) — Firestore ไม่มี TTL/CHECK constraint อัตโนมัติที่ผูกกับ business logic นี้ | Express route `POST /api/pairing/redeem` (`apps/web/server/routes/pairing/index.ts`, **ไม่มี** `authenticate` middleware) — อ่าน document, เทียบ `expiresAt < now()` แล้วคืน `410 Gone` ถ้าไม่พบ/หมดอายุ, ถ้าสำเร็จเรียก `ref.delete()` ก่อนออก custom token เสมอ (delete-on-redeem แทน `is_used` flag — ดูหัวข้อ 3.17/4 ข้อ 8) | Account & Session Management |
| **(ใหม่ 2026-09-25)** One live pairing code per account (หัวข้อ 4 ข้อ 10 — ขอรหัสใหม่ต้องลบรหัสเก่าที่ยังไม่หมดอายุ/ยังไม่ถูกใช้ของบัญชีเดียวกันทั้งหมดก่อน) | Top-level collection `pairingCodes/{code}` (ดูหัวข้อ 8.2) — Firestore ไม่มี unique-per-`uid` constraint ให้ใช้ฟรี (document ID คือรหัส ไม่ใช่ `uid`) | Express route `POST /api/pairing/create-code` (`apps/web/server/routes/pairing/index.ts`) — query `pairingCodes` ที่ `uid == req.userId` แล้ว batch-delete ทุกแถวที่พบ ก่อนสร้างเอกสารรหัสใหม่เสมอ (`invalidateExistingCodesFor()`) | Account & Session Management |
| **(ใหม่ 2026-09-25)** Pairing redeem rate limiting (หัวข้อ 3.20/4 ข้อ 11 — 5 ครั้งผิดภายใน 15 นาทีต่อ `client_ip_hash` → ล็อกจน window หมดอายุ, รีเซ็ตทันทีเมื่อสำเร็จ) | Top-level document `pairingRedeemAttempts/{sha256(ip)}` (ดูหัวข้อ 8.2) — Firestore ไม่มีกลไก rate-limit ในตัว | Express route `POST /api/pairing/redeem` เดียวกันข้างต้น — ตรวจ lock **ก่อน**อ่าน `pairingCodes/{code}` เสมอ (pre-check นอก transaction + re-check ซ้ำในธุรกรรมเดียวกับการอ่าน/ลบรหัส กันการ race), ตัดสินใจ lock/increment/reset ผ่านฟังก์ชันล้วน `apps/web/server/domain/pairingRateLimit.ts` (`isLocked`/`recordFailedAttempt`/`retryAfterSeconds`) ที่ไม่แตะ Firestore/Express โดยตรง (unit-testable) | Account & Session Management |
| **(ใหม่ 2026-09-25)** Wearable reading retroactive correction (หัวข้อ 4 ข้อ 12 — session ที่ปิดจบไปแล้วต้องแก้ `daily_log` ของ `workout_session.log_date` ด้วยส่วนต่าง ไม่ใช่ค่าเต็ม) | `wearableReading`/`actualCalorieBurn` เป็น embedded map field ใน `workoutSessions/{sessionId}` (ดูหัวข้อ 8.2), `dailyLogs/{logDate}` เป็น document แยก — ไม่มี trigger ผูกให้ sync กันอัตโนมัติ | Express route `POST /api/integrations/wearable/readings` (`apps/web/server/routes/integration-gateway/index.ts`) — อ่าน `actualCalorieBurn.calculatedKcal` เดิม (ถ้ามี), คำนวณ `calorieDeltaKcal = calorieValueKcal - previousSessionKcal`, เขียน `wearableReading`/`actualCalorieBurn` ใหม่ + ปรับ `dailyLogs/{session.logDate}.accumulatedKcal`/`completionStatus` ในธุรกรรมเดียวกัน แล้วเรียก `recomputeStreak(userId)` หลัง commit | Integration Gateway (เขียนค่า/คำนวณ delta) ร่วมกับ Logging & Streak (เจ้าของ completion/streak logic ที่ถูกเรียกใช้) |
| **(ใหม่ 2026-08-31 รอบ 9)** Today's recommendation cache ต้อง recompute เมื่อ `computed_for_date` ไม่ตรงกับวันนี้ หรือถูกเรียกจาก swap (REC-3) (`today_recommendation_snapshot`/`today_recommendation_rejected_video`, 1:1 ต่อผู้ใช้, overwrite ทับของเดิมทุกครั้ง) | Embedded map field `todaysRecommendation` ภายใน `users/{userId}` (ดูหัวข้อ 8.2) — ไม่มี TTL/trigger อัตโนมัติที่เปรียบเทียบวันที่ให้ฟรี | Express route `GET /api/workouts/today/recommendation` (`apps/web/server/routes/content-recommendation/index.ts`) เปรียบเทียบ `todaysRecommendation.computedFor` กับวันนี้เอง ก่อนตัดสินใจ recompute (เรียก YouTube Data API v3 + Anthropic Claude `claude-haiku-5-5` ใหม่ — แทน Google Gemini `gemini-3.6-flash` ที่ superseded แล้วเมื่อ 2026-12-13 ตาม tech-stack.md §3/§6.1; `todaysRecommendation` และ logical type → Firestore mapping ไม่เปลี่ยน) หรือคืนค่าที่แคชไว้; `POST /api/workouts/today/recommendation/swap` บังคับ recompute เสมอ โดยส่ง `rejectedVideoIds` สะสม + วิดีโอปัจจุบันเข้า exclude list ก่อนค้นหาใหม่ (ดูหัวข้อ 3.18/3.19/5) | Content Recommendation |
| **(ใหม่ 2026-09-07, แก้ไข 2026-09-07)** Account deletion cascade (ต้องลบทุกตารางที่ผูกกับผู้ใช้ตามลำดับก่อนลบ `user_account` เอง — ดูหัวข้อ 4 ข้อ 9) | ไม่มี cascade delete อัตโนมัติของ Firestore ระหว่าง subcollection/collection แยกกับ parent document เลย (ลบ parent document ไม่ได้ลบ subcollection ที่อยู่ใต้มันอัตโนมัติ หรือลบ document ใน top-level collection อื่นที่แค่มี field อ้างถึง uid — ต้องลบเองทีละเอกสาร) | Express route `DELETE /api/account` (`apps/web/server/routes/account-session/deleteAccount.ts`, ผ่าน `authenticate` middleware) วนลบทุก document ใน 5 subcollection (`dailyLogs`/`dayStatus`/`weeklyPlanEntries`/`weightRecords`/`workoutSessions`) เป็น batch ก่อน แล้ว query top-level collection `pairingCodes` ที่ `uid == userId` ลบทุกแถวที่พบ (ถ้ามี, แก้ไข 2026-09-07 — เดิมไม่ลบ) แล้วจึงลบ document `users/{userId}` เอง (รวม embedded field ทั้งหมดไปพร้อมกันในการลบครั้งเดียว) แล้วเรียก `auth.deleteUser(userId)` เป็นลำดับสุดท้ายภายใน try/catch ที่ treat `auth/user-not-found` เป็นความสำเร็จ (idempotent ต่อการเรียกซ้ำ, แก้ไข 2026-09-07) | Account & Session Management |

ดู [tech-stack.md](tech-stack.md) สำหรับ mapping ที่เหลือ (HLA Component → implementation, REST
convention → Express.js routing บน Google Cloud Run) และเหตุผลการเลือก stack
