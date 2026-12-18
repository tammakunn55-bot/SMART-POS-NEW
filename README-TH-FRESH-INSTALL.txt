SMART-POS v1.0.5 — ชุดติดตั้งฐานข้อมูลใหม่แบบไม่ลบข้อมูลเดิม
สถานะ: PRE-RELEASE / ยังไม่รับรองใช้งานขายจริง

ไฟล์ในชุด
- SMART-POS-v1.0.5.html : โปรแกรมหน้าร้านต้นฉบับ
- SMART-POS-v1.0.5.sql  : SQL Fresh Install ที่แก้ให้ไม่มีคำสั่ง DROP
- sw.js, manifest.webmanifest, icon.svg : ไฟล์ประกอบ PWA

1. สิ่งที่แก้ใน SQL ชุดนี้
- เปลี่ยนเป็น Fresh Install เท่านั้น สร้างตาราง ฟังก์ชัน View, RLS และ Storage policy ใหม่
- ไม่มีคำสั่ง DROP TABLE / DROP FUNCTION / DROP VIEW / DROP POLICY และไม่มี dynamic DROP
- ตรวจชื่อ object ของ SMART-POS ก่อนเริ่ม หากพบตาราง, view, ฟังก์ชัน, policy หรือ bucket ที่ชนกัน จะ RAISE EXCEPTION และ rollback ทั้ง transaction
- ไม่ลบหรือเขียนทับ schema/table/policy/bucket เดิม
- ไม่ใช้ ON CONFLICT DO UPDATE กับ Storage buckets อีกต่อไป
- ต้องติดตั้งใน Supabase project ใหม่ที่มี Supabase Auth และ Storage พร้อมใช้งาน

2. วิธีติดตั้งฐานข้อมูลใหม่
1) สร้าง Supabase project ใหม่สำหรับ SMART-POS โดยเฉพาะ
2) เปิด SQL Editor แล้ววางไฟล์ SMART-POS-v1.0.5.sql ทั้งไฟล์ จากนั้น Run ครั้งเดียว
3) หากขึ้นข้อความ object/bucket/policy ชนกัน ให้หยุด อย่าลบ object ที่มีอยู่เพื่อให้สคริปต์ผ่าน ให้ตรวจสอบโปรเจกต์ก่อน
4) สร้างผู้ใช้ผ่าน Supabase Authentication แล้วปิด public sign-ups หลังสร้างบัญชีเจ้าของร้าน
5) เปิดแอป กรอก Project URL และ anon/publishable key เท่านั้น ห้ามนำ service_role key ไปใส่ใน HTML หรือส่งให้ผู้อื่น
6) สมัคร/เข้าสู่ระบบ แล้วตั้งค่าบัญชีเจ้าของร้านผ่านหน้าจอของแอป

3. ข้อควรระวัง
- SQL นี้ไม่ใช่ migration และไม่ใช่สคริปต์สำหรับอัปเกรดฐานข้อมูลเดิม
- ห้ามรันใน Supabase project ที่มีข้อมูลร้านจริงหรือมีตารางชื่อซ้ำ
- ห้ามแก้ปัญหา object ชนกันด้วยการลบตาราง/ฟังก์ชัน/Storage policy ที่ไม่ทราบที่มา
- SQL ยังไม่ได้ execute บน PostgreSQL/Supabase จริงในสภาพแวดล้อมนี้ จึงยังไม่รับรองว่า deploy ผ่านทุกเงื่อนไข

4. ประเด็นที่ยังค้างก่อนเปิดขายจริง (ไม่ปกปิด)
- QR PromptPay ใน HTML เดิมเรียก promptpay.io โดยส่ง PromptPay ID และยอดเงินไปยังบุคคลที่สาม และไม่ทำงานเมื่อออฟไลน์ ต้องเปลี่ยนเป็นสร้าง EMVCo payload + QR ในเครื่องด้วยไลบรารีที่บรรจุในแอปก่อนเปิดใช้งานจริง
- ไลบรารีหลักบางตัวและฟอนต์ยังโหลดจาก CDN จึงยังไม่รับรองการเปิดแอปแบบออฟไลน์ครั้งแรก/อุปกรณ์ที่ไม่มี cache
- ยังมีการใช้ Date.now() ในบางจุดที่สร้างรหัสรายการ ต้องแยกจุดที่เป็น ID ออกจาก timestamp และเปลี่ยน ID ให้เป็น UUID/crypto-random ก่อนรับรองการใช้งานหลายอุปกรณ์
- ระบบซิงก์ยังต้องผ่านการทดสอบ end-to-end เรื่อง tombstone สำหรับการลบสินค้า/variant, idempotency, การสลับอุปกรณ์ และการกู้คิวหลังปิดแอป
- IndexedDB มีโครงสร้างเก็บ record แยกแล้ว แต่เส้นทาง persist ยัง serialize state ทั้งก้อนในหน่วยความจำก่อนเปรียบเทียบ record จึงยังไม่ใช่การเขียนเฉพาะ record จากทุกจุดของแอป
- ยังไม่ได้ทดสอบจริงบน Safari iOS, Android, พื้นที่จัดเก็บเต็ม, offline/online สลับไปมา, Supabase RPC/RLS และกระบวนการสำรอง/กู้คืน

5. ขอบเขตการออกแบบ
- ร้านเดียว / เจ้าของร้านคนเดียว / ใช้บัญชี Supabase Auth เดียว
- ใช้สลับอุปกรณ์ 2–3 เครื่อง ไม่ออกแบบระบบแคชเชียร์หรือหลายสาขา
- การติดตั้ง SQL ต้องทำในโปรเจกต์ใหม่เท่านั้น

สรุป: สิ่งที่แก้และส่งมอบในชุดนี้คือ SQL Fresh Install แบบไม่ลบ object เดิมและคู่มือติดตั้งที่ตรงกับพฤติกรรมจริง ส่วนตัวแอปยังไม่ควรนำไปใช้รับเงินจริงจนกว่าจะปิดประเด็นในหัวข้อ 4 และทดสอบกับ Supabase จริงครบถ้วน


6. คู่มือสร้าง Supabase และสร้างบัญชีเจ้าของร้านคนแรก (ทำตามลำดับ)

A) สร้าง Supabase Project
1) เข้า https://supabase.com/dashboard แล้วสมัคร/เข้าสู่ระบบบัญชี Supabase
2) เลือก Organization ที่ต้องการ แล้วกด New project
3) ตั้งชื่อ Project เช่น SMART-POS และตั้งรหัสผ่าน Database ให้แข็งแรง
   - รหัสผ่าน Database นี้ไม่ใช่รหัสผ่านเข้าแอป และไม่ต้องนำไปใส่ใน HTML
   - เก็บรหัสผ่านไว้ใน Password Manager อย่าส่งในแชตหรือใส่ในไฟล์โปรแกรม
4) เลือก Region ที่ใกล้ผู้ใช้ เช่น Southeast Asia (Singapore) หากมีให้เลือก
5) กด Create new project และรอจน Database พร้อมใช้งาน

B) สร้างโครงสร้างฐานข้อมูล
1) เปิด Project ที่เพิ่งสร้าง
2) ไปที่ SQL Editor > New query
3) เปิดไฟล์ SMART-POS-v1.0.5.sql จาก ZIP คัดลอกเนื้อหาทั้งไฟล์
4) วางลง SQL Editor แล้วกด Run เพียงครั้งเดียว
5) ตรวจผลลัพธ์ว่าไม่มี Error และคำสั่งจบสมบูรณ์
6) หากพบข้อความ object/table/function/policy/bucket ชนกัน ให้หยุดทันที
   ห้ามลบ object ที่ชนเพื่อบังคับให้ติดตั้งผ่าน ให้สร้าง Project ใหม่สำหรับ SMART-POS
หมายเหตุ: SQL นี้เป็น Fresh Install เท่านั้น ไม่ใช่สคริปต์อัปเกรด

C) คัดลอก Project URL และ Publishable key
1) ในหน้า Project กดปุ่ม Connect (หรือไปที่ Project Settings > API Keys)
2) คัดลอก Project URL
3) คัดลอก Publishable key ซึ่งปกติขึ้นต้นด้วย sb_publishable_
4) นำสองค่านี้ไปกรอกในหน้า ตั้งค่า > ฐานข้อมูล/Supabase ของ SMART-POS แล้วกดทดสอบการเชื่อมต่อและบันทึก
5) ถ้าโปรเจกต์เก่ามีเฉพาะ anon key ก็เป็นคีย์สาธารณะรุ่นเดิมที่ใช้แทนได้ แต่ควรใช้ Publishable key สำหรับโปรเจกต์ใหม่
ข้อห้ามเด็ดขาด:
- ห้ามนำ Secret key หรือ service_role key ไปใส่ในแอป, HTML, GitHub, เว็บไซต์ หรือส่งให้บุคคลอื่น
- Publishable key เปิดเผยได้ตามการออกแบบ แต่ความปลอดภัยของข้อมูลต้องอาศัย Auth และ RLS ใน SQL ด้วย
- ห้ามส่ง Database password ให้แอป

D) เตรียม URL สำหรับยืนยันอีเมล
1) แนะนำให้เปิด SMART-POS ผ่านเว็บไซต์ HTTPS ที่เชื่อถือได้ แทนการเปิดไฟล์ HTML ด้วย file://
2) ใน Supabase ไปที่ Authentication > URL Configuration
3) ตั้ง Site URL เป็น URL หลักที่ใช้เปิด SMART-POS
4) เพิ่ม URL ของแอปลง Redirect URLs ด้วย รวมถึง URL สำหรับทดสอบที่ใช้งานจริง
5) บันทึกการตั้งค่า
หากเปิดแอปจาก file:// หรือ URL ไม่ตรงกับ Redirect URLs ลิงก์ยืนยันอีเมลอาจพากลับเข้าแอปไม่ได้

E) สร้างบัญชีเริ่มต้น (เจ้าของร้านคนแรก)
1) เปิด SMART-POS และตรวจว่าตั้ง Project URL กับ Publishable key แล้ว
2) เปิดเมนูตั้งค่าบัญชีร้าน/เข้าสู่ระบบร้าน แล้วเลือก “สมัครร้านใหม่”
3) กรอกข้อมูล:
   - อีเมลเจ้าของร้าน: ใช้อีเมลที่ควบคุมได้จริงและเข้าถึงกล่องจดหมายได้
   - รหัสผ่าน Supabase: ตั้งรหัสผ่านที่คาดเดายาก ไม่ใช้ PIN 4 หลัก
   - ชื่อร้านและชื่อเจ้าของร้าน
   - PIN เจ้าของร้าน 4 หลัก และยืนยัน PIN ให้ตรงกัน (ห้ามใช้เลขซ้ำ/เลขเรียง/เลขเดาง่าย)
4) กดสมัครร้านใหม่
5) สำหรับ Supabase Hosted Project โดยทั่วไปจะเปิดการยืนยันอีเมลไว้:
   - เปิดอีเมลจาก Supabase แล้วกด Confirm/Verify
   - กลับเข้า SMART-POS แล้วกรอกอีเมลกับรหัสผ่านเดิม กด “เข้าสู่ระบบร้าน”
   - ระบบอ่านข้อมูลชื่อร้าน/ชื่อเจ้าของร้าน/PIN hash จาก metadata ของบัญชี แล้วเรียก bootstrap_first_owner เพื่อสร้างแถว OWNER ใน app_users
6) หากตั้งค่าให้ไม่ต้องยืนยันอีเมลและสมัครสำเร็จพร้อม session ระบบจะสร้าง OWNER ให้อัตโนมัติทันที
7) เมื่อเข้าสู่ระบบสำเร็จ ให้ตรวจชื่อเจ้าของร้านและทดสอบล็อกอิน/ปลดล็อก PIN ก่อนนำเข้าข้อมูลร้าน

ข้อสำคัญเกี่ยวกับบัญชีแรก:
- อย่าสร้างแถว app_users ด้วยมือ และอย่าเรียก bootstrap_first_owner ด้วย SQL Editor เพราะฟังก์ชันต้องใช้ auth.uid() จาก session ผู้ใช้ที่ล็อกอินจริง
- เจ้าของร้านคนแรกจะถูกผูกกับ Supabase Auth user ที่สมัคร/เข้าสู่ระบบอยู่
- SQL อนุญาต OWNER ที่ active ได้เพียงหนึ่งบัญชีต่อฐานข้อมูล
- ถ้าข้อความแจ้งว่ามี OWNER อยู่แล้ว อย่าพยายามสมัครบัญชีใหม่เพื่อยึดสิทธิ์ ให้เข้าสู่ระบบด้วยบัญชีเจ้าของร้านเดิม

F) ปิดการสมัครสมาชิกสาธารณะหลังสร้างเจ้าของร้านคนแรก
1) กลับไป Supabase Dashboard > Authentication > Sign In / Providers (ชื่อเมนูอาจเปลี่ยนตามหน้าตา Dashboard)
2) ปิดตัวเลือก Allow new users to sign up / Enable Signups
3) อย่าปิด Email provider และอย่าปิดการ Sign in
4) บัญชีเดิมยังเข้าสู่ระบบได้ตามปกติ แต่บุคคลทั่วไปจะสมัครบัญชีใหม่ไม่ได้
5) อุปกรณ์อีก 1–2 เครื่องให้เปิดแอป กรอก Project URL/Publishable key ชุดเดียวกัน แล้วเข้าสู่ระบบด้วยอีเมลและรหัสผ่านเจ้าของร้านเดิม จากนั้นปลดล็อกด้วย PIN เจ้าของร้าน
ข้อควรทราบ: ถ้าต้องการสมัครบัญชีใหม่ภายหลัง ต้องเปิด signups ชั่วคราวและปิดกลับทันทีหลังดำเนินการ แต่ระบบนี้ออกแบบให้ใช้บัญชีเจ้าของร้านเดียว ไม่จำเป็นต้องสร้างบัญชีแยกตามอุปกรณ์

G) ตรวจสอบหลังติดตั้ง
- SQL Editor: ตรวจว่ามีตาราง app_users, products, product_variants, bills และตารางระบบหลัก
- Authentication > Users: ต้องเห็นอีเมลเจ้าของร้านที่ยืนยันแล้ว
- Table Editor > app_users: ต้องมี OWNER หนึ่งรายการ และ auth_user_id ต้องผูกกับ Auth user
- เปิดแอปแล้วทดสอบเชื่อมต่อ, เข้าสู่ระบบ, เพิ่มสินค้า, ซิงก์, ออกจากระบบและเข้าสู่ระบบใหม่
- ก่อนใช้งานจริงให้ทดสอบบนอุปกรณ์จริงทุกเครื่อง และทำ Backup/Export ข้อมูลก่อนนำเข้าข้อมูลสินค้าจริง

ลิงก์เอกสารทางการ Supabase
- สร้าง Project และเริ่มต้น: https://supabase.com/dashboard
- API keys และความแตกต่าง Publishable/Secret: https://supabase.com/docs/guides/getting-started/api-keys
- URL Configuration/Auth redirects: https://supabase.com/docs/guides/auth/redirect-urls
- Production security checklist: https://supabase.com/docs/guides/security/production-checklist

