import { Injectable } from "@angular/core";
import { Question } from "../models/adventure.model";

export interface ArabicHint {
  first: string;
  second: string;
}

@Injectable({ providedIn: "root" })
export class ArabicHintsService {
  getHints(adventureId: string, question: Question): ArabicHint {
    const text = this.normalize(question.pregunta.es);

    switch (adventureId) {
      case "plazas": return this.plazas(text);
      case "aire": return this.air(text);
      case "trafico": return this.traffic(text);
      case "juventud": return this.youth(text);
      default: return this.general(question.competencia);
    }
  }

  private normalize(value: string): string {
    return value.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  }

  private plazas(t: string): ArabicHint {
    if (t.includes("porcentaje")) return {
      first: "ابحث عن عدد الأماكن المطلوبة في السؤال، ثم عن إجمالي الأماكن المعروضة في السنة نفسها.",
      second: "اقسم عدد الأماكن المطلوبة على إجمالي الأماكن المعروضة، ثم اضرب الناتج في 100."
    };
    if (t.includes("diferencia") || t.includes("no figuran como pagadas")) return {
      first: "حدد عدد الأماكن المعروضة وعدد الأماكن المدفوعة في السنة المذكورة.",
      second: "اطرح عدد الأماكن المدفوعة من عدد الأماكن المعروضة. انتبه إلى السنة الصحيحة."
    };
    if (t.includes("plazas libres") || t.includes("significa")) return {
      first: "ابحث عن تعريف «الأماكن الشاغرة» في بيانات الحالة، ولا تخلط بينها وبين الأماكن غير المدفوعة.",
      second: "استخدم تعريف المؤشر كما ورد في السجل؛ لا تفترض أن الأماكن الشاغرة تساوي الفرق بين الأماكن المعروضة والمدفوعة."
    };
    if (t.includes("no se puede extraer")) return {
      first: "ميّز بين المعلومات الموجودة فعلاً في السجل والمعلومات التي لا يعرضها.",
      second: "لا تستنتج أسباباً أو خصائص للأشخاص إذا كانت البيانات السنوية لا تتضمنها."
    };
    if (t.includes("personas y solicitudes")) return {
      first: "انتبه إلى أن عدد الأشخاص ليس بالضرورة مساوياً لعدد الطلبات.",
      second: "قارن مؤشر «الأشخاص المتقدمين» بمؤشر «طلبات الأماكن» كلّاً على حدة."
    };
    if (t.includes("decision") || t.includes("mejor respaldada")) return {
      first: "ارجع إلى أعداد الأماكن المعروضة والمخصصة والمدفوعة والشاغرة.",
      second: "اختر اقتراحاً يستند إلى ما تظهره السجلات، ولا تدّعِ أن البيانات تفسر أسباب المشكلة."
    };
    return {
      first: "حدد السنة والمؤشر المطلوبين في السؤال.",
      second: "ابحث عن السنة نفسها في بطاقة الأدلة، ثم اقرأ الحقل الذي يطابق اسم المؤشر."
    };
  }

  private air(t: string): ArabicHint {
    if (t.includes("media aritmetica") || t.includes("promedio")) return {
      first: "اجمع قياسات الأيام الثلاثة للملوث نفسه.",
      second: "اقسم المجموع على ثلاثة، ثم قرّب النتيجة إلى منزلة عشرية واحدة إذا طُلب ذلك."
    };
    if (t.includes("variacion porcentual")) return {
      first: "حدد قيمة التاريخ الأول وقيمة التاريخ الأخير، وانتبه إلى ترتيب التاريخين.",
      second: "احسب الفرق بين القيمة الأخيرة والأولى، واقسمه على قيمة اليوم الأول، ثم اضرب في 100."
    };
    if (t.includes("amplitud")) return {
      first: "حدد أكبر قيمة وأصغر قيمة بين القياسات.",
      second: "اطرح أصغر قيمة من أكبر قيمة؛ الناتج هو سعة التغير."
    };
    if (t.includes("valor corresponde")) return {
      first: "حدد اسم الملوث والتاريخ المطلوبين في السؤال.",
      second: "ابحث عن التاريخ نفسه في سجل القياسات، ثم اقرأ عمود PM10 أو NOx المطلوب."
    };
    if (t.includes("dato adicional") || t.includes("causas")) return {
      first: "فكر في العوامل التي قد تؤثر في تركيز الملوثات، مثل الطقس أو حركة المرور.",
      second: "اختر معلومة إضافية تساعد على اختبار تفسير محتمل، مثل بيانات الطقس أو حركة المرور في الأيام نفسها."
    };
    if (t.includes("extrapolar") || t.includes("todo vitoria") || t.includes("conclusion")) return {
      first: "اسأل نفسك: هل تكفي ثلاث قياسات لتمثيل جميع الأيام والمناطق؟",
      second: "تحقق من عدد المحطات والفترات الزمنية وتغطية القياسات قبل تعميم النتيجة على المدينة كلها."
    };
    if (t.includes("decision") || t.includes("recomendacion")) return {
      first: "حدد ما الذي يمكن ملاحظته مباشرةً في القياسات المتاحة.",
      second: "اختر توصية حذرة تستند إلى هذه القياسات، واذكر الحاجة إلى بيانات إضافية قبل التعميم."
    };
    return {
      first: "حدد الملوث والفترة الزمنية التي يتحدث عنها السؤال.",
      second: "استخدم قياسات الملوث والتواريخ المطلوبة فقط، ولا تخلط بين PM10 وNOx."
    };
  }

  private traffic(t: string): ArabicHint {
    if (t.includes("porcentaje")) return {
      first: "حدد عدد المركبات في فئة السرعة المطلوبة وإجمالي المركبات.",
      second: "اقسم عدد المركبات في الفئة على إجمالي المركبات واضرب الناتج في 100."
    };
    if (t.includes("diferencia")) return {
      first: "ابحث عن العددين أو القيمتين اللتين يطلب السؤال مقارنتهما.",
      second: "اطرح القيمة الأصغر من الأكبر للحصول على الفرق."
    };
    if (t.includes("juntos") || t.includes("suman") || t.includes("suma")) return {
      first: "حدد فئتي السرعة المطلوب جمعهما في جدول نطاقات السرعة.",
      second: "اجمع عدد المركبات في الفئة الأولى وعددها في الفئة الثانية."
    };
    if (t.includes("velocidad media")) return {
      first: "تذكر أن السرعة المتوسطة تلخص حركة المركبات التي رصدها الكاشف خلال الفترة.",
      second: "لا تعتبرها سرعة كل مركبة على حدة، ولا تستنتج منها سلوك جميع السائقين."
    };
    if (t.includes("no podemos asegurar") || t.includes("precaucion") || t.includes("conclusion")) return {
      first: "انتبه إلى أن السجل يصف كاشفاً واحداً وفترة زمنية محددة.",
      second: "لا تعمم النتيجة على أوقات أو طرق أخرى دون بيانات إضافية قابلة للمقارنة."
    };
    if (t.includes("decision") || t.includes("responsable")) return {
      first: "استخدم عدد المركبات وفئات السرعة والفترة التي يغطيها السجل.",
      second: "اختر قراراً يتناسب مع حدود هذه البيانات، واطلب قياسات إضافية قبل التعميم."
    };
    return {
      first: "حدد الكاشف والتاريخ والفترة الزمنية المطلوبة.",
      second: "ارجع إلى السجل المطابق واقرأ الحقل الذي يطلبه السؤال فقط."
    };
  }

  private youth(t: string): ArabicHint {
    if (t.includes("media aritmetica") || t.includes("promedio")) return {
      first: "حدد القيمتين المطلوبتين في الفئة والسنة نفسيهما.",
      second: "اجمع القيمتين ثم اقسم الناتج على اثنين للحصول على المتوسط الحسابي."
    };
    if (t.includes("diferencia") || t.includes("cuanto supera")) return {
      first: "ابحث عن القيمتين للمجموعة والسنة نفسيهما.",
      second: "اطرح القيمة الأصغر من الأكبر. وإذا طُلبت نسبة الزيادة، اقسم الفرق على القيمة الأصغر واضرب في 100."
    };
    if (t.includes("porcentaje") || t.includes("por ciento")) return {
      first: "تحقق أولاً من تعريف المؤشر ووحدته في مصدر البيانات.",
      second: "إذا كانت القيم نسباً مئوية، فقارنها بالنقاط المئوية؛ ولا تحولها إلى نسب زيادة إلا إذا طلب السؤال ذلك."
    };
    if (t.includes("no permite concluir") || t.includes("precaucion") || t.includes("comparar grupos")) return {
      first: "تأكد من أن المجموعات والسنوات والمؤشر المستخدم قابلة للمقارنة.",
      second: "لا تستنتج أسباب السلوك أو تفضيلات كل فرد من قيمة مجمعة لمجموعة."
    };
    if (t.includes("decision") || t.includes("respetaria")) return {
      first: "استند إلى القيم والفئات والسنوات التي تعرضها البطاقة.",
      second: "اقترح قراراً تبرره البيانات، واذكر ما يلزم معرفته قبل تعميمه."
    };
    if (t.includes("valor registra") || t.includes("que valor")) return {
      first: "حدد السنة والمجموعة والنشاط الثقافي المذكور في السؤال.",
      second: "ابحث عن تقاطع المجموعة والسنة مع العمود المطلوب: السينما أو الحفلات أو المتاحف أو المسرح."
    };
    return {
      first: "حدد السنة والمجموعة والمؤشر الذي يسأل عنه السؤال.",
      second: "قارن القيم ضمن المجموعة والسنة نفسيهما، وانتبه إلى وحدة المؤشر."
    };
  }

  private general(competencia: string): ArabicHint {
    if (competencia === "matematicas") return {
      first: "حدد الأعداد والمعطيات التي تحتاج إليها من السؤال والجدول.",
      second: "اختر العملية الحسابية المناسبة، ونفذها خطوة بخطوة."
    };
    if (competencia === "ciencias") return {
      first: "افصل بين المعلومات التي تعرضها البيانات والتفسيرات المحتملة.",
      second: "اختر استنتاجاً تدعمه الأدلة المتاحة فقط."
    };
    return {
      first: "اقرأ السؤال وحدد الكلمات أو المؤشرات الأساسية.",
      second: "ابحث عن المعلومة المطابقة في جدول الأدلة وتحقق من اسم الحقل."
    };
  }
}
