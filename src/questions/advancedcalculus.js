export default [
  {
    "id": 1,
    "type": "mcq",
    "category": "Differential Equations - Basics",
    "question": "1. The class of the D.E. d³y/dx³ + dy/dx + sin y = x² + 10 is:",
    "options": [
      "ordinary",
      "algebraic",
      "integral"
    ],
    "answer": "ordinary",
    "explanation": "المعادلة تفاضلية عادية (Ordinary Differential Equation - ODE) لأنها تحتوي على متغير مستقل واحد فقط (x) ومشتقات عادية لـ y بالنسبة لـ x."
  },
  {
    "id": 2,
    "type": "mcq",
    "category": "Differential Equations - Basics",
    "question": "2. The order of the D.E. d³y/dx³ + (d²y/dx²)⁶ + dy/dx + y = 0 is:",
    "options": [
      "1",
      "2",
      "3"
    ],
    "answer": "3",
    "explanation": "رتبة المعادلة التفاضلية (Order) هي رتبة أعلى مشتقة موجودة فيها، وهي هنا المشتقة الثالثة d³y/dx³، إذن الرتبة = 3 (الأس 6 يؤثر فقط على المشتقة الثانية ولا يغير الرتبة)."
  },
  {
    "id": 3,
    "type": "mcq",
    "category": "Differential Equations - Basics",
    "question": "3. The degree of the D.E. d³y/dx³ + dy/dx + y = 0 is:",
    "options": [
      "1",
      "2",
      "3"
    ],
    "answer": "1",
    "explanation": "درجة المعادلة التفاضلية (Degree) هي أعلى أس مرفوعة له أعلى مشتقة (بعد التخلص من الكسور والجذور للمشتقات). أعلى مشتقة هي d³y/dx³ وأسها 1."
  },
  {
    "id": 4,
    "type": "mcq",
    "category": "Differential Equations - Basics",
    "question": "4. The type of the D.E. d³y/dx³ + dy/dx + y² = 0 is:",
    "options": [
      "linear",
      "nonlinear",
      "nonhomogenous"
    ],
    "answer": "nonlinear",
    "explanation": "المعادلة غير خطية (Nonlinear) بسبب وجود الحد y² (المتغير التابع y مرفوع لأس غير الواحد)."
  },
  {
    "id": 5,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "5. The type of the D.E. (2xy² − 3)dx + (2yx² + 7)dy = 0 is:",
    "options": [
      "linear",
      "exact",
      "homogenous"
    ],
    "answer": "exact",
    "explanation": "المعادلة تامة (Exact) لأن M = 2xy² − 3 و N = 2yx² + 7، وعند التفاضل الجزئي نجد: ∂M/∂y = 4xy = ∂N/∂x."
  },
  {
    "id": 6,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "6. The solution of the D.E. y' + xy = x is:",
    "options": [
      "y = 0",
      "y = 1",
      "y = -1"
    ],
    "answer": "y = 1",
    "explanation": "بالتعويض بـ y = 1 (ومنه y' = 0) في المعادلة نحصل على: 0 + x(1) = x وهو يحقق المعادلة."
  },
  {
    "id": 7,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "7. The type of the D.E. e^(x+y) dx − dy = 0 is:",
    "options": [
      "linear",
      "exact",
      "separable"
    ],
    "answer": "separable",
    "explanation": "المعادلة قابلة لفصل المتغيرات (Separable) لأن e^(x+y) = eˣ · eʸ، ويمكن كتابتها على الصورة: eˣ dx = e⁻ʸ dy."
  },
  {
    "id": 8,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "8. The type of the D.E. (y − x)dx + (x + y)dy = 0 is:",
    "options": [
      "linear",
      "exact",
      "homogenous"
    ],
    "answer": "homogenous",
    "explanation": "الإجابة المحددة في بنك الأسئلة هي homogenous لأن كل حد من الدرجة الأولى (dy/dx = (x − y)/(x + y) تعتمد على y/x). ملاحظة رياضية: المعادلة تحقق أيضاً شرط التمام (Exact) لأن ∂M/∂y = 1 = ∂N/∂x."
  },
  {
    "id": 9,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "9. The type of the D.E. (3x² + 2y sin 2x)dx + (2 sin²x + 3y²)dy = 0 is:",
    "options": [
      "linear",
      "exact",
      "Bernoulli"
    ],
    "answer": "exact",
    "explanation": "المعادلة تامة (Exact) لأن: ∂M/∂y = 2 sin 2x، و ∂N/∂x = 4 sin x cos x = 2 sin 2x، أي أن ∂M/∂y = ∂N/∂x."
  },
  {
    "id": 10,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "10. The type of the D.E. cos x · y' + y sin x = 1 is:",
    "options": [
      "linear",
      "homogenous",
      "Bernoulli"
    ],
    "answer": "linear",
    "explanation": "المعادلة خطية من الرتبة الأولى في y؛ بقسمة الطرفين على cos x تصبح: y' + (tan x)y = sec x، وهي على الصورة القياسية y' + P(x)y = Q(x)."
  },
  {
    "id": 11,
    "type": "mcq",
    "category": "First-Order ODEs",
    "question": "11. The type of the D.E. (3xy − 1)y' + y² = 0 is:",
    "options": [
      "linear",
      "homogenous",
      "separable"
    ],
    "answer": "linear",
    "explanation": "المعادلة خطية في المتغير x كدالة في y (وليست خطية في y)؛ بإعادة الترتيب نحصل على: y²(dx/dy) + 3xy − 1 = 0 ⇒ dx/dy + (3/y)x = 1/y²."
  },
  {
    "id": 12,
    "type": "mcq",
    "category": "Second-Order Linear ODEs",
    "question": "12. The characteristic exponents of the D.E. y'' − 2y' + y = 0 are:",
    "options": [
      "λ₁ = λ₂ = 1",
      "λ₁ = −1, λ₂ = 1",
      "λ₁ = 1, λ₂ = 2"
    ],
    "answer": "λ₁ = λ₂ = 1",
    "explanation": "المعادلة المميزة هي: λ² − 2λ + 1 = 0 ⇒ (λ − 1)² = 0، وبالتالي يوجد جذر حقيقي مكرر: λ₁ = λ₂ = 1."
  },
  {
    "id": 13,
    "type": "mcq",
    "category": "Second-Order Linear ODEs",
    "question": "13. The characteristic exponents of the D.E. y'' − 2y' − 3y = 0 are:",
    "options": [
      "λ₁ = −1, λ₂ = 3",
      "λ₁ = −3, λ₂ = 1",
      "λ₁ = 3, λ₂ = 2"
    ],
    "answer": "λ₁ = −1, λ₂ = 3",
    "explanation": "المعادلة المميزة هي: λ² − 2λ − 3 = 0 ⇒ (λ − 3)(λ + 1) = 0، إذن الجذور هي: λ₁ = −1 و λ₂ = 3."
  },
  {
    "id": 14,
    "type": "mcq",
    "category": "Second-Order Linear ODEs",
    "question": "14. The characteristic exponents of the D.E. y'' + 4y' + 13y = 0 are:",
    "options": [
      "λ₁,₂ = −2 ± 3i",
      "λ₁,₂ = 2 ± 3i",
      "λ₁,₂ = −2 ± i"
    ],
    "answer": "λ₁,₂ = −2 ± 3i",
    "explanation": "المعادلة المميزة هي: λ² + 4λ + 13 = 0 ⇒ (λ + 2)² + 9 = 0 ⇒ λ + 2 = ±3i ⇒ λ₁,₂ = −2 ± 3i."
  },
  {
    "id": 15,
    "type": "mcq",
    "category": "Second-Order Linear ODEs",
    "question": "15. The characteristic exponents of the D.E. y'' + 16y = 0 are:",
    "options": [
      "λ₁,₂ = ±4",
      "λ₁,₂ = ±4i",
      "λ₁,₂ = 2 ± 2i"
    ],
    "answer": "λ₁,₂ = ±4i",
    "explanation": "المعادلة المميزة هي: λ² + 16 = 0 ⇒ λ² = −16 ⇒ λ₁,₂ = ±4i."
  },
  {
    "id": 16,
    "type": "mcq",
    "category": "Multivariable Calculus - Domain & Range",
    "question": "16. The domain of the function z = sin(x² + y²) is:",
    "options": [
      "R × R",
      "R⁺ × R",
      "R × R⁺"
    ],
    "answer": "R × R",
    "explanation": "الدالة sin معرفة لجميع الأعداد الحقيقية، وكثيرة الحدود x² + y² معرفة لكل (x, y) ∈ R²، لذا فالمجال هو R × R."
  },
  {
    "id": 17,
    "type": "mcq",
    "category": "Multivariable Calculus - Domain & Range",
    "question": "17. The range of the function z = sin⁻¹(x + y) is:",
    "options": [
      "−π/2 ≤ z ≤ π/2",
      "0 ≤ z ≤ 1",
      "−1 ≤ z ≤ 1"
    ],
    "answer": "−π/2 ≤ z ≤ π/2",
    "explanation": "المدى القياسي لدالة الجيب العكسية sin⁻¹ هو الفترة المغلقة [−π/2, π/2]، أي −π/2 ≤ z ≤ π/2."
  },
  {
    "id": 18,
    "type": "mcq",
    "category": "Multivariable Calculus - Partial Derivatives",
    "question": "18. For the function z = xʸ, the value of zₓ + zᵧ is equal to:",
    "options": [
      "z(ln x + y/x)",
      "z(y/x − ln x)",
      "z(ln x − y/x)"
    ],
    "answer": "z(ln x + y/x)",
    "explanation": "المشتقات الجزئية: zₓ = y x^(y−1) = z(y/x)، و zᵧ = xʸ ln x = z ln x. إذن zₓ + zᵧ = z(ln x + y/x)."
  },
  {
    "id": 19,
    "type": "mcq",
    "category": "Multivariable Calculus - Extrema",
    "question": "19. The conditions to obtain the maximum of the function f(x, y) on the discriminant D and f should be:",
    "options": [
      "D > 0, fₓₓ < 0",
      "D > 0, fₓₓ > 0",
      "D = 0"
    ],
    "answer": "D > 0, fₓₓ < 0",
    "explanation": "حسب اختبار المشتقة الثانية لدالة في متغيرين (D = fₓₓfᵧᵧ − fₓᵧ²): لكي توجد قيمة عظمى محلية يجب أن يكون D > 0 و fₓₓ < 0."
  },
  {
    "id": 20,
    "type": "written",
    "category": "Differential Equations - Classification Table",
    "question": "20. Complete the table (state the order of each DE and whether it is linear or nonlinear):\n1) RL Circuit: L(dI/dt) + RI = V₀\n2) Rocket motion: d²y/dt² + (gR²)(1/y²) = 0\n3) LRC Circuit: L(d²q/dt²) + R(dq/dt) + (1/C)q = V(t)\n4) Mass-Spring System: d²x/dt² + √(k/m)x = 0\n5) Pendulum: d²θ/dt² + (g/l)sin θ = 0",
    "options": [],
    "answer": "1) RL Circuit: Order = 1, Linear\n2) Rocket motion: Order = 2, Nonlinear\n3) LRC Circuit: Order = 2, Linear\n4) Mass-Spring System: Order = 2, Linear\n5) Pendulum: Order = 2, Nonlinear",
    "explanation": "معادلة الصاروخ غير خطية بسبب الحد 1/y²، ومعادلة البندول غير خطية بسبب sin θ. أما الدائرتان RL و LRC ونظام الكتلة-الزنبرك فجميعها خطية لأن المتغير التابع ومشتقاته تظهر من الدرجة الأولى دون دوال غير خطية (ملاحظة: في الملف الأصلي كُتبت √(k/m) بدلاً من k/m المعتادة فيزيائياً، لكن هذا لا يؤثر على كونها من الرتبة الثانية وخطية)."
  },
  {
    "id": 21,
    "type": "written",
    "category": "Multivariable Calculus - Domain & Range",
    "question": "Written 1. Find the domain and the range of the function z = ln(x + y). Sketch the domain in the x-y plane.",
    "options": [],
    "answer": "Domain: x + y > 0 (all points in the xy-plane above the dashed line y = −x)\nRange: z ∈ (−∞, ∞) = R",
    "explanation": "لكي تكون دالة اللوغاريتم الطبيعي ln معرفة يجب أن يكون ما بداخلها موجباً تماماً: x + y > 0، لذا يُرسم المستقيم y = −x بخط متقطع (غير داخل ضمن المجال) وتُظلل المنطقة التي فوقه، بينما المدى يغطي جميع الأعداد الحقيقية R."
  },
  {
    "id": 22,
    "type": "written",
    "category": "Multivariable Calculus - Domain & Range",
    "question": "Written 2. Find the domain and the range of the function z = sin⁻¹(x + y). Sketch the domain in the x-y plane.",
    "options": [],
    "answer": "Domain: −1 ≤ x + y ≤ 1 (the closed strip between the solid lines x + y = −1 and x + y = 1)\nRange: −π/2 ≤ z ≤ π/2",
    "explanation": "مدخل الدالة sin⁻¹ يجب أن يقع في [−1, 1]، لذلك −1 ≤ x + y ≤ 1 (شريط محصور بين المستقيمين المتصلين y = −x − 1 و y = −x + 1)، والمدى هو [−π/2, π/2]."
  },
  {
    "id": 23,
    "type": "written",
    "category": "Multivariable Calculus - Domain & Range",
    "question": "Written 3. Find the domain and the range of the function z = cos⁻¹(x² + y²). Sketch the domain in the x-y plane.",
    "options": [],
    "answer": "Domain: 0 ≤ x² + y² ≤ 1 (the closed unit disk centered at the origin with radius 1)\nRange: 0 ≤ z ≤ π/2",
    "explanation": "شرط الدالة cos⁻¹ هو −1 ≤ x² + y² ≤ 1، وبما أن x² + y² ≥ 0 دائماً فإن المجال هو القرص المغلق 0 ≤ x² + y² ≤ 1. وعندما يتغير المدخل من 0 إلى 1 تتناقص قيمة cos⁻¹ من π/2 إلى 0، لذا فالمدى هو 0 ≤ z ≤ π/2."
  },
  {
    "id": 24,
    "type": "written",
    "category": "Implicit Differentiation",
    "question": "Written 4. An equation connects x and y is given by eʸ − eˣ + xy = 0. Find dy/dx.",
    "options": [],
    "answer": "dy/dx = (eˣ − y) / (eʸ + x)",
    "explanation": "بالتفاضل الضمني بالنسبة لـ x: نحصل على eʸ(dy/dx) − eˣ + y + x(dy/dx) = 0. بتجميع حدود dy/dx: (eʸ + x)(dy/dx) = eˣ − y، إذن dy/dx = (eˣ − y)/(eʸ + x)."
  },
  {
    "id": 25,
    "type": "written",
    "category": "Multivariable Calculus - Partial Derivatives",
    "question": "Written 5. Prove that if u = 1 / √(x² + y² + z²), then ∂²u/∂x² + ∂²u/∂y² + ∂²u/∂z² = 0.",
    "options": [],
    "answer": "Let r² = x² + y² + z², so u = r⁻¹ and ∂r/∂x = x/r.\nuₓ = −r⁻²(x/r) = −x r⁻³\nuₓₓ = −r⁻³ + 3x² r⁻⁵\nBy symmetry: uᵧᵧ = −r⁻³ + 3y² r⁻⁵, u_zz = −r⁻³ + 3z² r⁻⁵\nAdding them: uₓₓ + uᵧᵧ + u_zz = −3r⁻³ + 3r⁻⁵(x² + y² + z²) = −3r⁻³ + 3r⁻⁵(r²) = 0.",
    "explanation": "نضع r² = x² + y² + z² فتصبح u = r⁻¹، وباستخدام قاعدة السلسلة وحاصل الضرب مع التماثل بين المتغيرات x و y و z نجد أن مجموع المشتقات الثانية (معادلة لابلاس) يساوي صفراً."
  },
  {
    "id": 26,
    "type": "written",
    "category": "Multivariable Calculus - Partial Derivatives",
    "question": "Written 6. Prove that if z = ln(x² + y²), then ∂²z/∂x² + ∂²z/∂y² = 0.",
    "options": [],
    "answer": "zₓ = 2x / (x² + y²), zₓₓ = [2(x² + y²) − 4x²] / (x² + y²)² = 2(y² − x²) / (x² + y²)²\nzᵧ = 2y / (x² + y²), zᵧᵧ = 2(x² − y²) / (x² + y²)²\nzₓₓ + zᵧᵧ = [2(y² − x²) + 2(x² − y²)] / (x² + y²)² = 0.",
    "explanation": "نحسب المشتقة الجزئية الأولى والثانية بالنسبة لـ x و y باستخدام قاعدة القسمة، ثم نجمعهما فنجد أن البسط يلاشي نفسه ويساوي صفراً (معادلة لابلاس في بعدين)."
  },
  {
    "id": 27,
    "type": "written",
    "category": "Partial Differential Equations - Verification",
    "question": "Written 7. Show that φ = A e^(−kt/2) sin(pt) cos(qx) satisfies the equation ∂²φ/∂x² = (1/c²)(∂²φ/∂t² + k ∂φ/∂t), provided that p² = c²q² − k²/4.",
    "options": [],
    "answer": "φₓₓ = −q²φ.\nLet g(t) = e^(−kt/2) sin(pt):\ng'(t) = e^(−kt/2)[−(k/2)sin(pt) + p cos(pt)]\ng''(t) = e^(−kt/2)[(k²/4 − p²)sin(pt) − kp cos(pt)]\ng'' + kg' = e^(−kt/2)[(k²/4 − p² − k²/2)sin(pt) + (−kp + kp)cos(pt)] = −(p² + k²/4)g(t).\nTherefore (1/c²)(φₜₜ + kφₜ) = −(1/c²)(p² + k²/4)φ.\nSubstituting p² = c²q² − k²/4 gives p² + k²/4 = c²q², so RHS = −(c²q²/c²)φ = −q²φ = φₓₓ.",
    "explanation": "نشتق مرتين بالنسبة لـ x فنحصل على −q²φ، ثم نشتق مرة ومرتين بالنسبة لـ t ونجمع (φₜₜ + kφₜ) فتختفي حدود cos(pt) ويبقى −(p² + k²/4)φ، وبالتعويض بالشرط المعطى يتساوى الطرفان."
  },
  {
    "id": 28,
    "type": "written",
    "category": "Multivariable Calculus - Extrema",
    "question": "Written 8. Find the extreme value(s) of the function f(x, y) = −x² − y² + xy + 2x + y.",
    "options": [],
    "answer": "Critical point: (5/3, 4/3).\nfₓₓ = −2, fᵧᵧ = −2, fₓᵧ = 1, D = (−2)(−2) − 1² = 3 > 0.\nSince D > 0 and fₓₓ < 0, there is a local maximum at (5/3, 4/3) with value f(5/3, 4/3) = 7/3.",
    "explanation": "نساوي fₓ = −2x + y + 2 = 0 و fᵧ = −2y + x + 1 = 0 فنحصل على النقطة الحرجة (5/3, 4/3). وحيث D = 3 > 0 و fₓₓ = −2 < 0، توجد قيمة عظمى محلية تساوي 7/3."
  },
  {
    "id": 29,
    "type": "written",
    "category": "Multivariable Calculus - Extrema",
    "question": "Written 9. Test local maximum and minimum of the function f(x, y) = x⁴ + y⁴ − 4xy + 1.",
    "options": [],
    "answer": "Critical points: (0, 0), (1, 1), (−1, −1).\nfₓₓ = 12x², fᵧᵧ = 12y², fₓᵧ = −4, D = 144x²y² − 16.\n- At (0, 0): D = −16 < 0 ⇒ Saddle point (no extremum).\n- At (1, 1): D = 128 > 0, fₓₓ = 12 > 0 ⇒ Local minimum, f = −1.\n- At (−1, −1): D = 128 > 0, fₓₓ = 12 > 0 ⇒ Local minimum, f = −1.",
    "explanation": "من fₓ = 0 ⇒ y = x³ و fᵧ = 0 ⇒ x = y³ نحصل على x = x⁹ أي x = 0, ±1. وبالتطبيق في المميز D = 144x²y² − 16 نحدد نوع كل نقطة حرجة."
  },
  {
    "id": 30,
    "type": "written",
    "category": "Multivariable Calculus - Extrema",
    "question": "Written 10. Test local maximum and minimum of the function f(x, y) = x³ + y³ − 3xy.",
    "options": [],
    "answer": "Critical points: (0, 0) and (1, 1).\nfₓₓ = 6x, fᵧᵧ = 6y, fₓᵧ = −3, D = 36xy − 9.\n- At (0, 0): D = −9 < 0 ⇒ Saddle point.\n- At (1, 1): D = 27 > 0, fₓₓ = 6 > 0 ⇒ Local minimum, f = −1.",
    "explanation": "من fₓ = 0 ⇒ y = x² و fᵧ = 0 ⇒ x = y² نجد x = x⁴ ⇒ x(x³ − 1) = 0 أي x = 0 أو x = 1، ومن اختبار المشتقة الثانية تكون (0, 0) نقطة سرج و (1, 1) صغرى محلية قيمتها −1."
  },
  {
    "id": 31,
    "type": "written",
    "category": "Multivariable Calculus - Extrema",
    "question": "Written 11. Test the function z = x² − xy + y² + 3x − 2y + 1 for maximum and minimum.",
    "options": [],
    "answer": "Critical point: (−4/3, 1/3).\nfₓₓ = 2, fᵧᵧ = 2, fₓᵧ = −1, D = 4 − 1 = 3 > 0.\nSince D > 0 and fₓₓ > 0, there is a local minimum at (−4/3, 1/3) with f_min = −4/3.",
    "explanation": "بحل fₓ = 2x − y + 3 = 0 و fᵧ = −x + 2y − 2 = 0 نجد x = −4/3 و y = 1/3. وحيث D = 3 > 0 و fₓₓ = 2 > 0 توجد صغرى محلية قيمتها −4/3."
  },
  {
    "id": 32,
    "type": "written",
    "category": "First-Order ODEs - Separation",
    "question": "Written 12. If dθ/dt = (−γ/2) sin(α − θ), θ(0) = α [see note on initial condition typo in PDF], where α and γ are constants, prove that: cos(α − θ) = [1 + cos(α) − (1 − cos(α))e^(γt)] / [1 + cos(α) + (1 − cos(α))e^(γt)].",
    "options": [],
    "answer": "Let u = α − θ, so du/dt = −dθ/dt = (γ/2) sin u.\nSeparating: ∫ csc u du = ∫ (γ/2) dt ⇒ ln|tan(u/2)| = (γ/2)t + C ⇒ tan²(u/2) = K e^(γt).\nUsing θ(0) = 0 (so u(0) = α): K = tan²(α/2) = (1 − cos α)/(1 + cos α).\nSince cos u = (1 − tan²(u/2)) / (1 + tan²(u/2)):\ncos(α − θ) = [1 − ((1 − cos α)/(1 + cos α))e^(γt)] / [1 + ((1 − cos α)/(1 + cos α))e^(γt)]\n= [1 + cos(α) − (1 − cos(α))e^(γt)] / [1 + cos(α) + (1 − cos(α))e^(γt)].",
    "explanation": "ملاحظة هامة: في نص السؤال بالملف كُتب الشرط الابتدائي θ(0) = α وهو خطأ مطبعي لأن الطرف الأيمن عند t = 0 يساوي cos(α) مما يتطلب θ(0) = 0 (أي u(0) = α). بالفرض u = α − θ وفصل المتغيرات ثم استخدام المتطابقة cos u = (1 − tan²(u/2))/(1 + tan²(u/2)) نحصل على الإثبات المطلوب."
  },
  {
    "id": 33,
    "type": "written",
    "category": "ODE Applications - RL Circuits",
    "question": "Written 13. For the RL-circuit with R = 11 Ω, L = 0.1 H, and E = 48 V (initially I(0) = 0):\nI. Model the RL-circuit.\nII. Solve the resulting ODE for the current I(t) (amperes).\nIII. Find the current at t = 4 sec.",
    "options": [],
    "answer": "I. Model: L(dI/dt) + RI = E ⇒ 0.1(dI/dt) + 11I = 48 ⇒ dI/dt + 110I = 480, I(0) = 0.\nII. Solution: I(t) = (48/11)(1 − e^(−110t)) A.\nIII. At t = 4 s: I(4) = (48/11)(1 − e^(−440)) ≈ 4.36 A.",
    "explanation": "بتطبيق قانون كيرشوف للجهد (V_L + V_R = E) نحصل على معادلة خطية من الرتبة الأولى عامل تكاملها μ(t) = e^(110t). وبعد التكامل والتعويض بـ I(0) = 0 نجد c = −48/11."
  },
  {
    "id": 34,
    "type": "written",
    "category": "ODE Applications - Modeling",
    "question": "Written 14. (a) Consider a suspension bridge cable modeled by d²y/dx² = w/H = constant = a, with boundary/initial conditions y(0) = 0, y'(0) = 0, and y(20) = 5. Find the equation of the cable y(x) and the ratio w/H.",
    "options": [],
    "answer": "y(x) = x² / 80 (a parabola), with w/H = a = 1/40.",
    "explanation": "بالتكامل مرتين: y' = ax + c₁ ومن y'(0) = 0 نجد c₁ = 0. ثم y = (a/2)x² + c₂ ومن y(0) = 0 نجد c₂ = 0. بالتعويض بـ y(20) = 5 نحصل على (a/2)(400) = 5 ⇒ a/2 = 1/80 ⇒ a = 1/40."
  },
  {
    "id": 35,
    "type": "written",
    "category": "ODE Applications - Mechanical Vibrations",
    "question": "Written 15. The equation of motion of a shock absorber is m(d²y/dt²) + μ(dy/dt) + ky = 0 with y(0) = 1, y'(0) = 0. Find the vertical displacement y(t) for m = 100 kg, μ = 0, and k = 100 N/m.",
    "options": [],
    "answer": "y(t) = cos t",
    "explanation": "بالتعويض بالمعطيات نحصل على 100y'' + 100y = 0 ⇒ y'' + y = 0، ومعادلتها المميزة λ² + 1 = 0 ⇒ λ = ±i، إذن y = C₁ cos t + C₂ sin t. ومن y(0) = 1 نجد C₁ = 1، ومن y'(0) = 0 نجد C₂ = 0. وهي حركة تذبذبية غير مخمدة بتردد ω = √(k/m) = 1 rad/s."
  },
  {
    "id": 36,
    "type": "written",
    "category": "ODE Applications - Mechanics",
    "question": "Written 16. A projectile of mass m is launched with initial velocity v₀ at angle θ₀ at t = 0 with air resistance R = βv. The x-motion ODE is m(d²x/dt²) + β(dx/dt) = 0, with x(0) = 0 and (dx/dt)(0) = v₀ cos θ₀. Prove that x(t) = v₀ cos θ₀ [1 − e^(−t)] for m = 1 kg and β = 1.",
    "options": [],
    "answer": "For m = 1, β = 1: x'' + x' = 0.\nCharacteristic equation: λ² + λ = 0 ⇒ λ = 0, −1.\nGeneral solution: x(t) = C₁ + C₂ e^(−t).\nx'(0) = −C₂ = v₀ cos θ₀ ⇒ C₂ = −v₀ cos θ₀.\nx(0) = C₁ + C₂ = 0 ⇒ C₁ = v₀ cos θ₀.\nHence x(t) = v₀ cos θ₀ [1 − e^(−t)].",
    "explanation": "ملاحظة: الرقم β = 1 سقط سهواً في سطر المطلوب بصفحة 12 ولكنه مذكور بوضوح في بداية الحل بصفحة 13 (With m = 1, β = 1). المعادلة من الرتبة الثانية ثابتة المعاملات وجذورها 0 و −1."
  },
  {
    "id": 37,
    "type": "written",
    "category": "ODE Applications - Newton's Law of Cooling",
    "question": "Written 17. A homicide victim is found at 6:00 PM in an office building maintained at 72°F. When found, the body temperature was 85°F. Three hours later at 9:00 PM, it was 78°F. Assuming normal body temperature at time of death is 98.6°F, what is the approximate estimated time of death?",
    "options": [],
    "answer": "Approximately 3:13 PM (about 2.78 hours, or 2 hours and 47 minutes, before 6:00 PM).",
    "explanation": "بقانون نيوتن للتبريد: T(t) = 72 + C e^(−kt)، حيث t = 0 عند الساعة 6:00 PM. من T(0) = 85 نجد C = 13. ومن T(3) = 78 نجد 13 e^(−3k) = 6 ⇒ k = −(1/3)ln(6/13) ≈ 0.25773 hr⁻¹. وعند الوفاة T(t_d) = 98.6 ⇒ e^(−k t_d) = 26.6/13 ⇒ t_d ≈ −2.778 ساعة قبل السادسة مساءً، أي حوالي الساعة 3:13 مساءً."
  },
  {
    "id": 38,
    "type": "written",
    "category": "ODE Applications - RL Circuits",
    "question": "Written 18. A circuit consisting of a resistor R, an inductor L, and a voltage source V(t) in series obeys v(t) = R i(t) + L(di/dt), i(0) = 0. Prove that i(t) = 5[1 − e^(−t)] for v(t) = 5 V, R = 1 Ω, and L = 1 H.",
    "options": [],
    "answer": "Substituting v = 5, R = 1, L = 1: di/dt + i = 5, i(0) = 0.\nIntegrating factor: μ(t) = e^(∫1 dt) = eᵗ.\neᵗ i = ∫ 5 eᵗ dt = 5 eᵗ + c ⇒ i(t) = 5 + c e^(−t).\nUsing i(0) = 0: 5 + c = 0 ⇒ c = −5.\nTherefore i(t) = 5[1 − e^(−t)].",
    "explanation": "المعادلة خطية من الرتبة الأولى ويمكن حلها بعامل التكامل μ(t) = eᵗ (أو بفصل المتغيرات di/(5−i) = dt)، وبالتعويض بالشرط الابتدائي i(0) = 0 نحصل على الصيغة المطلوبة."
  },
  {
    "id": 39,
    "type": "written",
    "category": "ODEs - Direct Integration",
    "question": "Written 19 (p.13, #1). Solve the differential equation: ds/dt = 4t³ + 2eᵗ + 3, s(0) = 2.",
    "options": [],
    "answer": "s = t⁴ + 2eᵗ + 3t",
    "explanation": "بالتكامل المباشر بالنسبة لـ t: نحصل على s = t⁴ + 2eᵗ + 3t + c. وبالتعويض بـ s(0) = 2 نجد 0 + 2e⁰ + 0 + c = 2 ⇒ c = 0."
  },
  {
    "id": 40,
    "type": "written",
    "category": "First-Order ODEs - Homogeneous",
    "question": "Written 19 (p.14, #2 first). Solve the differential equation: dy/dx = [2xy e^((x/y)²)] / [y² + y² e^((x/y)²) + 2x² e^((x/y)²)].",
    "options": [],
    "answer": "1 + e^((x/y)²) = c·y",
    "explanation": "المعادلة متجانسة (Homogeneous). نعكسها ونضع x = vy (ومنه dx/dy = v + y dv/dy) فتؤول إلى y(dv/dy) = (1 + e^(v²))/(2v e^(v²))، وبفصل المتغيرات والتكامل نحصل على ln(1 + e^(v²)) = ln y + ln c ⇒ 1 + e^((x/y)²) = c·y."
  },
  {
    "id": 41,
    "type": "written",
    "category": "First-Order ODEs - Linear",
    "question": "Written 19 (p.14, #1 repeated). Solve the differential equation: dx/dy = 1 / (y + x²).",
    "options": [],
    "answer": "y = c eˣ − (x² + 2x + 2)",
    "explanation": "بقلب الطرفين تصبح المعادلة خطية في y: dy/dx − y = x² بعامل تكامل μ(x) = e⁻ˣ. نحصل على e⁻ˣ y = ∫ x² e⁻ˣ dx = −e⁻ˣ(x² + 2x + 2) + c (بالتكامل بالتجزئ مرتين)، ثم نضرب في eˣ."
  },
  {
    "id": 42,
    "type": "written",
    "category": "First-Order ODEs - Separable",
    "question": "Written 19 (p.14, #2 repeated). Solve the differential equation: (x²y + 2x²)(dy/dx) = xy + 2y + x + 2.",
    "options": [],
    "answer": "y + ln|y + 1| = ln|x| − 2/x + c",
    "explanation": "بأخذ العامل المشترك تصبح: x²(y + 2)(dy/dx) = (x + 2)(y + 1)، وهي قابلة للفصل: ∫(y + 2)/(y + 1) dy = ∫(x + 2)/x² dx ⇒ ∫(1 + 1/(y+1)) dy = ∫(1/x + 2/x²) dx."
  },
  {
    "id": 43,
    "type": "written",
    "category": "Second-Order Linear ODEs",
    "question": "Written 19 (p.14, #3). Solve the differential equation: d²y/dx² + 9y = 0.",
    "options": [],
    "answer": "y = c₁ cos 3x + c₂ sin 3x",
    "explanation": "المعادلة المميزة هي λ² + 9 = 0 ⇒ λ = ±3i (جذور تخيلية بحتة)، لذا فالحل العام هو y = c₁ cos 3x + c₂ sin 3x."
  },
  {
    "id": 44,
    "type": "written",
    "category": "Second-Order Linear ODEs",
    "question": "Written 19 (p.15, #4). Solve the differential equation: d²y/dx² − 4y = 0.",
    "options": [],
    "answer": "y = c₁ e^(2x) + c₂ e^(−2x)",
    "explanation": "المعادلة المميزة هي λ² − 4 = 0 ⇒ λ = ±2 (جذران حقيقيان مختلفان)، لذا فالحل العام هو y = c₁ e^(2x) + c₂ e^(−2x)."
  },
  {
    "id": 45,
    "type": "written",
    "category": "Second-Order Linear ODEs",
    "question": "Written 19 (p.15, #5). Solve the differential equation: d²y/dx² + 6(dy/dx) + 9y = 0.",
    "options": [],
    "answer": "y = (c₁ + c₂ x) e^(−3x)",
    "explanation": "المعادلة المميزة هي λ² + 6λ + 9 = (λ + 3)² = 0 ⇒ λ = −3 (جذر حقيقي مكرر)، لذا فالحل العام هو y = (c₁ + c₂ x) e^(−3x)."
  },
  {
    "id": 46,
    "type": "written",
    "category": "First-Order ODEs - Homogeneous",
    "question": "Written 19 (p.15, #6). Solve the differential equation: dx/dy = (x − y) / (x + y).",
    "options": [],
    "answer": "(1/2) ln(x² + y²) + tan⁻¹(x/y) = c",
    "explanation": "المعادلة متجانسة. بوضع x = vy نجد y(dv/dy) = −(v² + 1)/(v + 1)، وبالفصل والتكامل نحصل على (1/2)ln(v² + 1) + tan⁻¹(v) = −ln y + c. وبالتعويض v = x/y ودمج اللوغاريتمات (ln y يختصر مع −(1/2)ln y²) نحصل على الحل النهائي."
  }
];

