import type { Service } from "./types";

// 圖片目前都是佔位圖（public/images/services/*.jpg），之後換成正式照片時檔名不變就不用改程式

export const services: Service[] = [
  {
    id: "family-medicine",
    name: "家庭醫學科",
    summary: "從感冒、過敏到慢性病追蹤，做全家人健康的第一站。",
    conditions: ["感冒", "咳嗽", "發燒", "季節性過敏", "過敏性鼻炎", "扁桃腺炎", "高血壓", "糖尿病", "高血脂", "腸胃炎", "口腔癌篩檢"],
    photo: { src: "/images/services/family-medicine.jpg", alt: "家庭醫學科" },
  },
  {
    id: "gastroenterology",
    name: "腸胃科",
    summary: "胃鏡、大腸鏡與腹部超音波，找出腸胃不適的原因。",
    conditions: ["胃痛", "胃脹", "胃食道逆流", "消化道潰瘍", "幽門桿菌", "大腸癌篩檢", "大腸瘜肉追蹤", "胃鏡", "大腸鏡", "腹部超音波", "B型肝炎", "C型肝炎"],
    photo: { src: "/images/services/gastroenterology.jpg", alt: "腸胃科" },
  },
  {
    id: "health-checkup",
    name: "健康檢查",
    summary: "個人與企業健檢，搭配醫師一對一解說報告。",
    conditions: ["個人健康檢查", "企業健康檢查", "餐飲人員健康檢查", "骨質密度", "動脈硬化", "肺功能", "心電圖"],
    photo: { src: "/images/services/health-checkup.jpg", alt: "健康檢查" },
  },
  {
    id: "vaccination",
    name: "疫苗接種",
    summary: "流感、肺炎鏈球菌、帶狀皰疹等公費與自費疫苗。",
    conditions: ["流感疫苗", "肺炎鏈球菌疫苗", "帶狀皰疹疫苗", "HPV 疫苗", "百日咳疫苗", "出國疫苗"],
    photo: { src: "/images/services/vaccination.jpg", alt: "疫苗接種" },
  },
  {
    id: "ent",
    name: "耳鼻喉科",
    summary: "鼻過敏、鼻竇炎、中耳炎與喉嚨不適的診療。",
    conditions: ["鼻過敏", "鼻竇炎", "中耳炎", "耳鳴", "眩暈", "流鼻血", "打鼾", "聲音沙啞", "魚刺"],
    photo: { src: "/images/services/ent.jpg", alt: "耳鼻喉科" },
  },
  {
    id: "pediatrics",
    name: "小兒科",
    summary: "兒童健康檢查、預防接種與常見兒科疾病。",
    conditions: ["幼兒健康檢查", "兒童疫苗", "小兒氣喘", "異位性皮膚炎", "小兒慢性咳嗽", "腸病毒"],
    photo: { src: "/images/services/pediatrics.jpg", alt: "小兒科" },
  },
  {
    id: "dermatology",
    name: "皮膚科",
    summary: "青春痘、濕疹、蕁麻疹等常見皮膚問題。",
    conditions: ["青春痘", "濕疹", "異位性皮膚炎", "蕁麻疹", "帶狀皰疹", "香港腳", "灰指甲", "落髮", "病毒疣"],
    photo: { src: "/images/services/dermatology.jpg", alt: "皮膚科" },
  },
  {
    id: "chronic-care",
    name: "慢性病照護",
    summary: "三高、痛風與肝炎的長期追蹤與用藥調整。",
    conditions: ["高血壓", "糖尿病", "高血脂", "痛風", "B型肝炎", "C型肝炎", "貧血", "失眠"],
    photo: { src: "/images/services/chronic-care.jpg", alt: "慢性病照護" },
  },
  {
    id: "sleep-clinic",
    name: "睡眠門診",
    summary: "入睡困難、容易醒來或白天精神不濟，都可以先來聊聊。",
    conditions: ["失眠", "入睡困難", "淺眠", "早醒", "白天嗜睡"],
    photo: { src: "/images/services/sleep-clinic.jpg", alt: "睡眠門診" },
  },
  {
    id: "nutrition",
    name: "營養門診",
    summary: "慢性病飲食調整、體重控制與營養評估。",
    conditions: ["營養評估", "體重控制", "糖尿病飲食", "腎臟病飲食", "痛風飲食"],
    photo: { src: "/images/services/nutrition.jpg", alt: "營養門診" },
  },
  {
    id: "hrv",
    name: "自律神經檢測",
    summary: "透過心率變異（HRV）了解壓力與自律神經狀態。",
    conditions: ["自律神經", "HRV", "心率變異", "壓力", "心悸"],
    photo: { src: "/images/services/hrv.jpg", alt: "自律神經檢測" },
  },
  {
    id: "corporate-checkup",
    name: "企業健檢",
    summary: "依公司需求規劃員工健檢方案，可安排團體時段。",
    conditions: ["企業健檢", "員工健檢", "勞工健檢", "新進員工體檢"],
    photo: { src: "/images/services/corporate-checkup.jpg", alt: "企業健檢" },
  },
];

/** 服務項目頁上方的 4 張大卡 */
export const coreServiceIds = ["family-medicine", "gastroenterology", "health-checkup", "vaccination"];

/** 首頁「服務項目」區塊的 6 張卡 */
export const homeServiceIds = ["family-medicine", "ent", "gastroenterology", "pediatrics", "dermatology", "health-checkup"];

/** 依 id 陣列取出服務，順序跟 id 陣列一致 */
export function pickServices(ids: string[]): Service[] {
  return ids
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is Service => s !== undefined);
}
