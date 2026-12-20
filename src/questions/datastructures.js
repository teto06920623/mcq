export default [
  {
    "id": 1,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "1. Which principle does a Stack Abstract Data Type (ADT) follow?",
    "options": [
      "FIFO (First In, First Out)",
      "LIFO (Last In, First Out)",
      "Random Access",
      "Priority-based sorting"
    ],
    "answer": "LIFO (Last In, First Out)",
    "explanation": "المكدس (Stack) يتبع مبدأ LIFO (آخر ما يدخل هو أول ما يخرج)، مثل كومة الأطباق."
  },
  {
    "id": 2,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "2. Which notation provides an asymptotic upper bound?",
    "options": [
      "Big-O",
      "Big-Theta only",
      "Big-Omega only",
      "None"
    ],
    "answer": "Big-O",
    "explanation": "رمز Big-O يمثل الحد العلوي التقاربي (Asymptotic Upper Bound) لمعدل نمو زمن الخوارزمية."
  },
  {
    "id": 3,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "3. The algorithm function 10n³ + 2n² + n − 1 belongs to ……… data growth of {n²}.",
    "options": [
      "Big OH",
      "Big THETA",
      "Big OMEGA",
      "All"
    ],
    "answer": "Big OMEGA",
    "explanation": "الدالة من الدرجة الثالثة (n³) تنمو أسرع من (n²)، لذا تمثل (n²) حداً سفلياً تقاربياً لها أي تنتمي إلى Ω(n²)."
  },
  {
    "id": 4,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "4. What is the result of accessing a[9] when int a[5] is declared?",
    "options": [
      "Always zero",
      "Guaranteed compile error",
      "Undefined behavior",
      "Automatically resizes"
    ],
    "answer": "Undefined behavior",
    "explanation": "الوصول إلى فهرس خارج حدود المصفوفة في ++C (المصفوفة هنا فهارسها من 0 إلى 4) يسبب سلوكاً غير معرّف (Undefined behavior)."
  },
  {
    "id": 5,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "5. What are the two fundamental core operations associated with a Queue ADT?",
    "options": [
      "Push and Pop",
      "Enqueue and Dequeue",
      "Insert and Delete-First",
      "Add and Peek"
    ],
    "answer": "Enqueue and Dequeue",
    "explanation": "العمليتان الأساسيتان للطابور (Queue) هما Enqueue لإضافة عنصر في المؤخرة وDequeue لإزالة عنصر من المقدمة."
  },
  {
    "id": 6,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "6. Which operation is O(1) for a singly linked list when the head pointer is known?",
    "options": [
      "Search for value",
      "Insert at front",
      "Access 100th node",
      "Find tail without tail pointer"
    ],
    "answer": "Insert at front",
    "explanation": "مع معرفة مؤشر البداية (head)، تتم الإضافة في بداية القائمة المتصلة المفردة بخطوات ثابتة O(1) دون الحاجة للتنقل عبر العقد."
  },
  {
    "id": 7,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "7. In a list 10 → 20 → 30 → 40 → nullptr, which value is stored in the tail node?",
    "options": [
      "10",
      "20",
      "30",
      "40"
    ],
    "answer": "40",
    "explanation": "عقدة الذيل (Tail node) هي آخر عقدة في القائمة وتشير إلى nullptr، والقيمة المخزنة فيها هنا هي 40."
  },
  {
    "id": 8,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "8. What is the usual remedy for false-full in an array queue?",
    "options": [
      "Circular indexing",
      "Disable dequeue",
      "Use smaller capacity",
      "Reverse priorities"
    ],
    "answer": "Circular indexing",
    "explanation": "الفهرسة الدائرية (Circular indexing) تعيد استخدام الخانات الفارغة في بداية المصفوفة فتُعالج مشكلة الامتلاء الكاذب (False-full)."
  },
  {
    "id": 9,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "9. Which header file is required to use predefined mathematical functions such as sqrt() and pow() in C++?",
    "options": [
      "<cstdlib>",
      "<iostream>",
      "<cmath>",
      "<string>"
    ],
    "answer": "<cmath>",
    "explanation": "الدوال الرياضية الجاهزة مثل sqrt() وpow() في ++C موجودة داخل المكتبة <cmath>."
  },
  {
    "id": 10,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "10. What does the last node next pointer contain in a noncircular singly linked list?",
    "options": [
      "Head address",
      "nullptr",
      "Rear address",
      "Previous node"
    ],
    "answer": "nullptr",
    "explanation": "في القائمة المتصلة المفردة غير الدائرية، يحتوي مؤشر next في آخر عقدة على nullptr للإشارة إلى نهاية القائمة."
  },
  {
    "id": 11,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "11. What is the default initial value of global variables in C++ if they are not explicitly assigned a value?",
    "options": [
      "Garbage value",
      "Zero",
      "One",
      "Null pointer"
    ],
    "answer": "Zero",
    "explanation": "المتغيرات العامة (Global variables) في ++C تُهيّأ افتراضياً بالقيمة صفر (Zero) إذا لم تُسند لها قيمة صريحة."
  },
  {
    "id": 12,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "12. What is the main difference between stack and FIFO queue?",
    "options": [
      "Queue removes newest",
      "Stack removes newest; queue removes oldest",
      "Both remove oldest",
      "Neither stores data"
    ],
    "answer": "Stack removes newest; queue removes oldest",
    "explanation": "المكدس (LIFO) يحذف أحدث عنصر أُضيف، بينما الطابور (FIFO) يحذف أقدم عنصر أُضيف."
  },
  {
    "id": 13,
    "type": "tf",
    "category": "True / False",
    "question": "13. If a stack is full, POP operation must be executed. True or False?",
    "options": [
      "True",
      "False"
    ],
    "answer": "True",
    "explanation": "بحسب مفتاح إجابات ملف الـ PDF الإجابة True (باعتبار أن تنفيذ POP يُطلب لتفريغ مكان عند امتلاء المكدس)؛ لكن منطقياً في البرمجة لا يُشترط تنفيذ POP تلقائياً إلا إذا أردنا إضافة عنصر جديد (انظر أيضاً السؤال 74)."
  },
  {
    "id": 14,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "14. Which of the following operations inspects the item at the top of a stack without removing it?",
    "options": [
      "Pop",
      "Push",
      "Peek",
      "Enqueue"
    ],
    "answer": "Peek",
    "explanation": "عملية Peek تقرأ العنصر الموجود في قمة المكدس دون حذفه، بعكس Pop التي تزيله."
  },
  {
    "id": 15,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "15. What is a typical disadvantage of arrays for frequently changing lists?",
    "options": [
      "No indexing",
      "Every access is O(n)",
      "No contiguous storage",
      "Insertion and deletion can require shifting"
    ],
    "answer": "Insertion and deletion can require shifting",
    "explanation": "عند الإدراج أو الحذف في المصفوفات المتكررة التعديل، نضطر لتحريك (إزاحة) عدة عناصر للحفاظ على تجاورها في الذاكرة."
  },
  {
    "id": 16,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "16. Before linking a newly created dynamic node, what is typically required?",
    "options": [
      "Allocate the node",
      "Sort all nodes",
      "Delete head",
      "Reset all data"
    ],
    "answer": "Allocate the node",
    "explanation": "قبل ربط عقدة ديناميكية جديدة بالقائمة، يجب أولاً حجز مساحة لها في الذاكرة (Allocate the node) باستخدام new."
  },
  {
    "id": 17,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "17. For struct Item{int value;}; Item* p; which expression accesses value through a valid p?",
    "options": [
      "p.value",
      "p->value",
      "*p.value",
      "&p.value"
    ],
    "answer": "p->value",
    "explanation": "للوصول إلى عضو داخل struct عبر مؤشر (Pointer)، نستخدم معامل السهم (->) مثل p->value."
  },
  {
    "id": 18,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "18. In a stack implementation, what does the top pointer always track?",
    "options": [
      "The oldest element inserted into the stack.",
      "The element located at the bottom of the stack.",
      "The last item pushed onto the stack",
      "The total number of elements currently in the stack."
    ],
    "answer": "The last item pushed onto the stack",
    "explanation": "مؤشر القمة (top) يشير دائماً إلى آخر عنصر تم دفعه (push) إلى المكدس."
  },
  {
    "id": 19,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "19. Must PUSH be performed whenever a stack is nonempty?",
    "options": [
      "Yes",
      "No"
    ],
    "answer": "No",
    "explanation": "لا يشترط تنفيذ عملية PUSH لمجرد أن المكدس غير فارغ؛ فهي عملية اختيارية حسب منطق البرنامج."
  },
  {
    "id": 20,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "20. …….. is one of the most important stack operations.",
    "options": [
      "PUSH",
      "POP",
      "PEEK",
      "ALL"
    ],
    "answer": "ALL",
    "explanation": "العمليات الثلاث الأساسية والمهمة للمكدس هي PUSH للإضافة وPOP للحذف وPEEK للقراءة، لذا الإجابة الصحيحة ALL."
  },
  {
    "id": 21,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "21. Globally variables are set to value of ……. If not declared.",
    "options": [
      "Zero",
      "Minimum",
      "Maximum",
      "Average"
    ],
    "answer": "Zero",
    "explanation": "المتغيرات العامة غير المهيّأة في ++C تأخذ القيمة الافتراضية صفر (Zero)."
  },
  {
    "id": 22,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "22. Which is a lower bound notation?",
    "options": [
      "O",
      "Omega (Ω)",
      "Theta (Θ) only",
      "None"
    ],
    "answer": "Omega (Ω)",
    "explanation": "رمز Big-Omega (Ω) يمثل الحد السفلي التقاربي (Lower bound) لمعدل نمو الخوارزمية."
  },
  {
    "id": 23,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "23. Given struct Point{int x;int y;}; Point p{2,5}; what is p.y?",
    "options": [
      "2",
      "5",
      "7",
      "Error"
    ],
    "answer": "5",
    "explanation": "تهيئة المتغير p بالترتيب {2, 5} تسند 2 للعضو x و5 للعضو y، لذلك قيمة p.y هي 5."
  },
  {
    "id": 24,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "24. Which stack use is most appropriate?",
    "options": [
      "FIFO ticket line",
      "Checking matching brackets",
      "Round-robin service",
      "Sorted insertion"
    ],
    "answer": "Checking matching brackets",
    "explanation": "التحقق من تطابق الأقواس (Matching brackets) من أشهر تطبيقات المكدس لأن آخر قوس مفتوح يجب أن يُغلق أولاً."
  },
  {
    "id": 25,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "25. Which rule best describes a stack?",
    "options": [
      "FIFO",
      "The earliest item is always at top",
      "Random removal",
      "The most recently pushed item is at top"
    ],
    "answer": "The most recently pushed item is at top",
    "explanation": "أحدث عنصر أُضيف إلى المكدس (Last pushed) يكون دائماً في القمة (top) وهو أول ما يُحذف."
  },
  {
    "id": 26,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "26. For n sufficiently large, which grows faster?",
    "options": [
      "n log n",
      "n²",
      "log n",
      "n"
    ],
    "answer": "n²",
    "explanation": "لقيم n الكبيرة، الدالة التربيعية n² تنمو أسرع من n log n وn وlog n."
  },
  {
    "id": 27,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "27. Which operation reads the top of a nonempty std::stack without removal?",
    "options": [
      "front()",
      "top()",
      "pop()",
      "back()"
    ],
    "answer": "top()",
    "explanation": "في مكتبة STL القياسية لـ ++C، الدالة top() تُرجع العنصر في قمة std::stack دون إزالته."
  },
  {
    "id": 28,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "28. In a singly linked list, what does the next pointer of the very last node point to?",
    "options": [
      "The head pointer",
      "The previous node",
      "nullptr (Null)",
      "A random memory address"
    ],
    "answer": "nullptr (Null)",
    "explanation": "مؤشر next لآخر عقدة في القائمة المتصلة المفردة يشير إلى nullptr للدلالة على نهاية القائمة."
  },
  {
    "id": 29,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "29. Which pointer is added to each node of a doubly linked list?",
    "options": [
      "root",
      "prev",
      "priority",
      "index"
    ],
    "answer": "prev",
    "explanation": "تُضاف إلى كل عقدة في القائمة المتصلة المزدوجة (Doubly linked list) مؤشر إضافي باسم prev يشير إلى العقدة السابقة."
  },
  {
    "id": 30,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "30. Which one of the following describes a stack procedure?",
    "options": [
      "First one input is firstly one output",
      "First one input is pointed by the top",
      "Last one input is lastly one output",
      "Last one input is pointed by the top."
    ],
    "answer": "Last one input is pointed by the top.",
    "explanation": "في المكدس، آخر عنصر يُدخل (Last input) يكون دائماً هو العنصر الذي يشير إليه مؤشر القمة (top)."
  },
  {
    "id": 31,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "31. What is ceil(5.2)?",
    "options": [
      "5",
      "-5",
      "6",
      "-6"
    ],
    "answer": "6",
    "explanation": "الدالة ceil(5.2) تُقرّب العدد لأقرب عدد صحيح أكبر منه أو يساويه، فتكون النتيجة 6."
  },
  {
    "id": 32,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "32. In a singly linked list, what must be updated to insert node n after current?",
    "options": [
      "Only current data",
      "n->next and current->next",
      "Only head data",
      "Only tail data"
    ],
    "answer": "n->next and current->next",
    "explanation": "لإدراج عقدة n بعد العقدة current، يجب تحديث مؤشري n->next وcurrent->next لربط العقدة الجديدة دون فقدان باقي القائمة."
  },
  {
    "id": 33,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "33. What is wrong with int f(int a){ if(a>0) return a; }?",
    "options": [
      "No parameters",
      "Not all control paths return a value",
      "Cannot return int",
      "Must be void"
    ],
    "answer": "Not all control paths return a value",
    "explanation": "إذا كانت قيمة a أقل من أو تساوي 0 فلن تصل الدالة إلى جملة return، مما يعني عدم إرجاع قيمة في جميع مسارات التنفيذ."
  },
  {
    "id": 34,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "34. If two jobs have equal priority, what guarantees processing by arrival order?",
    "options": [
      "A stable priority queue",
      "Any heap automatically",
      "A stack",
      "Random selection"
    ],
    "answer": "A stable priority queue",
    "explanation": "طابور الأولوية المستقر (Stable priority queue) يضمن معالجة العناصر ذات الأولوية المتساوية حسب ترتيب وصولها (FIFO)."
  },
  {
    "id": 35,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "35. Which condition correctly detects a full circular queue of capacity SIZE, when one slot is reserved to distinguish full from empty?\nint front = 3, rear = 2;\nconst int SIZE = 5;\n// Choose the full-condition expression",
    "options": [
      "rear == SIZE - 1",
      "front == rear",
      "(front + 1) % SIZE == rear",
      "(rear + 1) % SIZE == front"
    ],
    "answer": "(rear + 1) % SIZE == front",
    "explanation": "عند حجز خانة واحدة للتفريق بين الامتلاء والفراغ، يكون الطابور الدائري ممتلئاً عندما يساوي (rear + 1) % SIZE قيمة front، وهنا (2 + 1) % 5 = 3 == front."
  },
  {
    "id": 36,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "36. From which end does DEQUEUE remove a linked queue node?",
    "options": [
      "Rear",
      "Front",
      "Middle",
      "Any node"
    ],
    "answer": "Front",
    "explanation": "عملية DEQUEUE تزيل العنصر من مقدمة الطابور (Front) لأنها أقدم عقدة أُضيفت."
  },
  {
    "id": 37,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "37. As shown in the following figure, which option is the best correct one?",
    "options": [
      "10 is the head",
      "40 is the last node",
      "a or b",
      "a & b"
    ],
    "answer": "a & b",
    "explanation": "بحسب الشكل التوضيحي في الصفحة 6 من الـ PDF لقائمة متصلة (count=5، head→10→20→30→40)، كل من كون 10 هي head و40 هي آخر عقدة صحيحان، لذا الإجابة a & b."
  },
  {
    "id": 38,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "38. Static memory is allocated at compilation time while dynamic memory is allocated at running time. True or False?",
    "options": [
      "True",
      "False",
      "Only for arrays",
      "Only for structures"
    ],
    "answer": "True",
    "explanation": "الذاكرة الساكنة (Static) تُحجز وقت الترجمة (Compile time)، بينما الديناميكية (Dynamic) تُحجز وقت التشغيل (Runtime)."
  },
  {
    "id": 39,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "39. What is the complexity of for(int i=0;i<n;i++) cout<<i;?",
    "options": [
      "O(1)",
      "O(n)",
      "O(n²)",
      "O(log n)"
    ],
    "answer": "O(n)",
    "explanation": "الحلقة التكرارية تدور من 0 إلى n−1 بمقدار ثابت في كل خطوة، لذا تعقيدها الزمني O(n)."
  },
  {
    "id": 40,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "40. The ceil value of 5.2 is ………",
    "options": [
      "5",
      "-5",
      "6",
      "-6"
    ],
    "answer": "6",
    "explanation": "الدالة ceil تقرّب 5.2 للأعلى إلى أقرب عدد صحيح وهو 6."
  },
  {
    "id": 41,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "41. Where is dynamically allocated memory (using the new operator) stored during runtime?",
    "options": [
      "The Stack",
      "The Code Segment",
      "The Heap",
      "The Data Segment"
    ],
    "answer": "The Heap",
    "explanation": "الذاكرة المحجوزة ديناميكياً عبر العامل new في ++C تُخزَّن في منطقة الـ Heap أثناء وقت التشغيل."
  },
  {
    "id": 42,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "42. What distinguishes valid function overloads?",
    "options": [
      "Different return type only",
      "Different parameter lists",
      "Different local names",
      "Different comments"
    ],
    "answer": "Different parameter lists",
    "explanation": "التحميل الزائد للدوال (Function overloading) يعتمد على اختلاف قوائم المعاملات (العدد أو الأنواع)، ولا يكفي اختلاف نوع الإرجاع فقط."
  },
  {
    "id": 43,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "43. Which C++ operator requests dynamic storage for an object?",
    "options": [
      "malloc only",
      "new",
      "sizeof",
      "&"
    ],
    "answer": "new",
    "explanation": "العامل new في ++C هو المخصص لحجز ذاكرة ديناميكية لكائن أو مصفوفة وقت التشغيل."
  },
  {
    "id": 44,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "44. What is the complexity of multiplying two n by n matrices using the conventional triple-loop algorithm?",
    "options": [
      "O(n)",
      "O(n²)",
      "O(n³)",
      "O(log n)"
    ],
    "answer": "O(n³)",
    "explanation": "ضرب مصفوفتين بحجم n×n بثلاث حلقات متداخلة ينفّذ n³ عملية تقريباً، أي تعقيد زمني O(n³)."
  },
  {
    "id": 45,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "45. Which notation provides a tight asymptotic bound?",
    "options": [
      "Big-O only",
      "Big-Theta",
      "Big-Omega only",
      "None"
    ],
    "answer": "Big-Theta",
    "explanation": "رمز Big-Theta (Θ) يوفر حداً تقاربياً محكماً (Tight bound) يجمع بين الحدين العلوي والسفلي معاً."
  },
  {
    "id": 46,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "46. What modification is made to create a doubly linked list?",
    "options": [
      "Adding an extra pointer field to each node pointing to the previous cell",
      "Making the list circular so the tail points back to the head.",
      "Doubling the data capacity of each node.",
      "Storing nodes in contiguous memory addresses."
    ],
    "answer": "Adding an extra pointer field to each node pointing to the previous cell",
    "explanation": "تحويل القائمة إلى مزدوجة يتم بإضافة حقل مؤشر إضافي في كل عقدة يشير إلى العقدة السابقة."
  },
  {
    "id": 47,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "47. What is wrong with struct Node { int data; Node* next; } (without trailing semicolon)?",
    "options": [
      "Missing struct terminator ;",
      "Pointer illegal",
      "int illegal",
      "Node must be class"
    ],
    "answer": "Missing struct terminator ;",
    "explanation": "في لغة ++C يجب إنهاء تعريف struct بفاصلة منقوطة (;) بعد القوس المغلق مباشرةً."
  },
  {
    "id": 48,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "48. What is printed by int a[4]={3,6,9,12}; cout << a[1]+a[3];?",
    "options": [
      "15",
      "18",
      "21",
      "12"
    ],
    "answer": "18",
    "explanation": "الفهرسة تبدأ من 0: العنصر a[1] قيمته 6 والعنصر a[3] قيمته 12، ومجموعهما 6 + 12 = 18."
  },
  {
    "id": 49,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "49. What does the address operator (&) do when placed before a variable name?",
    "options": [
      "It returns the value stored inside the variable.",
      "It returns the memory address of the variable.",
      "It deletes the variable from memory.",
      "It creates a dynamic copy of the variable."
    ],
    "answer": "It returns the memory address of the variable.",
    "explanation": "عامل العنوان (&) عند وضعه قبل اسم متغير يُرجع عنوان ذلك المتغير في الذاكرة."
  },
  {
    "id": 50,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "50. Within the queue linked list, where a new node can be en-queued?",
    "options": [
      "At the front",
      "After a given node",
      "At the rear",
      "Any position"
    ],
    "answer": "At the rear",
    "explanation": "إضافة عنصر جديد (enqueue) في الطابور المعتمد على قائمة متصلة تتم دائماً في المؤخرة (rear)."
  },
  {
    "id": 51,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "51. What is the initial value of an uninitialized global int?",
    "options": [
      "0",
      "-1",
      "Undefined",
      "1"
    ],
    "answer": "0",
    "explanation": "المتغير العام من نوع int بدون قيمة ابتدائية يُهيّأ تلقائياً بالقيمة 0 في ++C."
  },
  {
    "id": 52,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "52. Which unary operator obtains the address of an ordinary variable?",
    "options": [
      ".",
      ";",
      "&",
      "*"
    ],
    "answer": "&",
    "explanation": "العامل الأحادي (&) يُستخدم للحصول على عنوان الذاكرة لمتغير عادي."
  },
  {
    "id": 53,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "53. Which data structure is suitable for a printer job system that serves arrival order?",
    "options": [
      "Stack",
      "FIFO queue",
      "Binary search tree only",
      "Priority queue always"
    ],
    "answer": "FIFO queue",
    "explanation": "نظام طباعة المستندات يخدم المهام حسب أسبقية الوصول (الأول يُخدم أولاً)، وهو تطبيق مباشر للطابور (FIFO Queue)."
  },
  {
    "id": 54,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "54. ………is a part responsible for linking to the next new node of a linked list.",
    "options": [
      "Data Item",
      "Pointer",
      "Null",
      "Tail"
    ],
    "answer": "Pointer",
    "explanation": "المؤشر (Pointer / next) هو الجزء في العقدة المسؤول عن ربطها بالعقدة التالية في القائمة المتصلة."
  },
  {
    "id": 55,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "55. Compared to arrays, what is an advantage of a linked list?",
    "options": [
      "It allows instant random access to any element by index.",
      "Its size is dynamic and can grow or shrink at runtime",
      "It requires zero extra memory overhead.",
      "Elements are always stored in contiguous memory blocks."
    ],
    "answer": "Its size is dynamic and can grow or shrink at runtime",
    "explanation": "تتميز القائمة المتصلة بحجمها الديناميكي القابل للتمدد والانكماش وقت التشغيل دون الحاجة لحجز حجم ثابت مسبقاً."
  },
  {
    "id": 56,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "56. Allocate memory to a new node is done in the …………..",
    "options": [
      "Beginning of the linked list",
      "After a given node",
      "End of the linked list",
      "a & c & d"
    ],
    "answer": "a & c & d",
    "explanation": "حجز ذاكرة لعقدة جديدة يحدث عند الإضافة في البداية أو بعد عقدة معينة أو في النهاية. (ملاحظة: يوجد خطأ مطبعي في نص الخيار D بالـ PDF حيث كُتب \"a & c & d\" والمقصود جميع المواضع الثلاثة)."
  },
  {
    "id": 57,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "57. What is printed by queue<int> q; q.push(3); q.push(6); q.pop(); cout<<q.front();?",
    "options": [
      "3",
      "6",
      "9",
      "Nothing"
    ],
    "answer": "6",
    "explanation": "إدخال 3 ثم 6 ثم pop() يزيل أقدم عنصر (3)، فتبقى القيمة 6 في المقدمة ويطبع q.front() الرقم 6."
  },
  {
    "id": 58,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "58. Which initializes a pointer explicitly as pointing nowhere?",
    "options": [
      "int* p=nullptr;",
      "int p=nullptr;",
      "int* p=1;",
      "int& p=nullptr;"
    ],
    "answer": "int* p=nullptr;",
    "explanation": "لتهيئة مؤشر صراحةً بألا يشير لأي موقع ذاكرة، نكتب int* p = nullptr;."
  },
  {
    "id": 59,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "59. What is printed by int x=8; int* p=&x; *p=13; cout<<x;?",
    "options": [
      "8",
      "13",
      "Address",
      "Undefined"
    ],
    "answer": "13",
    "explanation": "المؤشر p يشير إلى x، لذا تغيير *p = 13 يعدّل قيمة x مباشرةً فتُطبع 13."
  },
  {
    "id": 60,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "60. When passing arguments by reference using reference variables (e.g., int& n1), what happens to the original arguments after the function is invoked?",
    "options": [
      "They remain completely unchanged.",
      "Their values can be changed by the function.",
      "They are automatically deleted from memory.",
      "They cause a compilation error."
    ],
    "answer": "Their values can be changed by the function.",
    "explanation": "التمرير بالمرجع (Pass by reference) يمرّر المتغير الأصلي نفسه وليس نسخة، فتتمكن الدالة من تعديل قيمته الأصلية."
  },
  {
    "id": 61,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "61. The algorithm function 10n² + 2 ∈ {n²} as ……….. data growth.",
    "options": [
      "Big OH",
      "Big THETA",
      "Big OMEGA",
      "All"
    ],
    "answer": "All",
    "explanation": "بما أن 10n² + 2 تنمو بنفس رتبة n²، فهي تحقق الحد العلوي (Big-O) والمحكم (Big-Theta) والسفلي (Big-Omega) معاً، لذا الإجابة All."
  },
  {
    "id": 62,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "62. Which statement correctly releases int* p=new int(4);?",
    "options": [
      "free(p);",
      "delete[] p;",
      "delete p;",
      "remove(p);"
    ],
    "answer": "delete p;",
    "explanation": "لتحرير ذاكرة متغير مفرد حُجز بـ new نستخدم delete p; (بينما delete[] للمصفوفات فقط)."
  },
  {
    "id": 63,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "63. What is the entry point of a linked list called?",
    "options": [
      "The Top",
      "The Rear",
      "The Head",
      "The Root"
    ],
    "answer": "The Head",
    "explanation": "نقطة الدخول إلى القائمة المتصلة تُسمى الرأس (Head) وهو المؤشر لأول عقدة فيها."
  },
  {
    "id": 64,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "64. In C++, what does the expression *pCount mean when working with pointers?",
    "options": [
      "The memory address where the pointer is stored.",
      "The value pointed to by pCount (Dereferencing)",
      "The total size of the pointer in bytes.",
      "A pointer to a pointer."
    ],
    "answer": "The value pointed to by pCount (Dereferencing)",
    "explanation": "وضع علامة النجمة (*) أمام مؤشر في تعبير يعني إزالة الإشارة (Dereferencing) للوصول إلى القيمة المخزنة في العنوان المشار إليه."
  },
  {
    "id": 65,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "65. What requirement does C++ have regarding the array size when declaring a regular array variable like double myList[size];?",
    "options": [
      "It must be a floating-point number.",
      "It can be any integer variable.",
      "It must be a constant expression",
      "It must be entered by the user at runtime."
    ],
    "answer": "It must be a constant expression",
    "explanation": "في ++C القياسية عند تعريف مصفوفة ثابتة، يجب أن يكون حجمها تعبيراً ثابتاً (Constant expression) معروفاً وقت الترجمة."
  },
  {
    "id": 66,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "66. Which symbol can be used to refer to a variable's address in the memory?",
    "options": [
      "(.)",
      "(;)",
      "(&)",
      "(*)"
    ],
    "answer": "(&)",
    "explanation": "الرمز (&) يُستخدم للحصول على عنوان المتغير في الذاكرة."
  },
  {
    "id": 67,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "67. When determining an algorithm's order of growth that consists of multiple terms (e.g., ), what is standard practice?",
    "options": [
      "Keep all terms to maintain mathematical precision.",
      "Ignore all terms except the fastest-growing term",
      "Average all the terms together.",
      "Drop all terms containing variables."
    ],
    "answer": "Ignore all terms except the fastest-growing term",
    "explanation": "عند تحديد رتبة النمو التقاربي لدالة متعددة الحدود، تُتجاهل جميع الحدود الأقل ويُحتفظ بالحد الأسرع نمواً فقط. (ملاحظة: المثال داخل القوسين مفقود في ملف الـ PDF الأصلي)."
  },
  {
    "id": 68,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "68. What is printed by int n=4; int& r=n; r=11; cout<<n;?",
    "options": [
      "4",
      "11",
      "Address",
      "Error"
    ],
    "answer": "11",
    "explanation": "المرجع r اسم بديل للمتغير n، لذا إسناد r = 11 يغيّر قيمة n نفسها وتُطبع 11."
  },
  {
    "id": 69,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "69. Which statement correctly defines a fixed-size array of 8 integers?",
    "options": [
      "int a(8);",
      "int a[8];",
      "int[8] a;",
      "array int a[8];"
    ],
    "answer": "int a[8];",
    "explanation": "الصيغة الصحيحة لتعريف مصفوفة ثابتة من 8 أعداد صحيحة في ++C هي int a[8];."
  },
  {
    "id": 70,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "70. In a Priority Queue ADT, how are elements accessed and removed?",
    "options": [
      "Elements are removed strictly based on FIFO order of arrival.",
      "Only the highest-priority element can be accessed and removed at any time",
      "Elements are removed in reverse chronological order (LIFO).",
      "Elements are accessed randomly regardless of priority."
    ],
    "answer": "Only the highest-priority element can be accessed and removed at any time",
    "explanation": "في طابور الأولوية (Priority Queue)، يُتاح ويُحذف العنصر ذو الأولوية الأعلى فقط في أي وقت بغض النظر عن ترتيب الوصول."
  },
  {
    "id": 71,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "71. Which symbol can be used to refer to a specific member inside a Structure?",
    "options": [
      "(.)",
      "(;)",
      "(&)",
      "(*)"
    ],
    "answer": "(.)",
    "explanation": "النقطة (.) هي المعامل المستخدم للوصول إلى عضو محدد داخل متغير من نوع struct."
  },
  {
    "id": 72,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "72. Where is a node normally added in a linked FIFO queue?",
    "options": [
      "Front",
      "Before front",
      "At rear",
      "Random position"
    ],
    "answer": "At rear",
    "explanation": "تتم إضافة عقدة جديدة عادةً في مؤخرة (rear) الطابور المرتبط بمبدأ FIFO."
  },
  {
    "id": 73,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "73. What is a major disadvantage of using an array-based implementation for lists?",
    "options": [
      "Random access is not allowed.",
      "Insertion and deletion are expensive due to required element shifting",
      "Elements are not stored in contiguous memory locations.",
      "Extra memory space is required for next pointers."
    ],
    "answer": "Insertion and deletion are expensive due to required element shifting",
    "explanation": "الإدراج والحذف في القوائم المعتمدة على المصفوفات مكلف زمنياً بسبب ضرورة إزاحة (shifting) العناصر المجاورة."
  },
  {
    "id": 74,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "74. Must POP be performed whenever a stack becomes full?",
    "options": [
      "Yes",
      "No; it is optional",
      "Yes, automatically",
      "Only in C++"
    ],
    "answer": "Yes",
    "explanation": "بحسب مفتاح إجابات ملف الـ PDF الإجابة A (Yes)؛ لكن من الناحية العلمية الصحيحة الإجابة B (No; it is optional) لأن POP ليست إلزامية إلا عند الرغبة في دفع عنصر جديد لمكدس ممتلئ."
  },
  {
    "id": 75,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "75. What is printed by int a[3]={2,4,6}; for(int i=2;i>=0;--i) cout<<a[i];?",
    "options": [
      "246",
      "642",
      "624",
      "24"
    ],
    "answer": "642",
    "explanation": "الحلقة تطبع عناصر المصفوفة بترتيب عكسي من الفهرس 2 إلى 0: a[2]=6 ثم a[1]=4 ثم a[0]=2 فيظهر 642."
  },
  {
    "id": 76,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "76. What does void update(int x){x+=5;} do to caller variable passed by value?",
    "options": [
      "Adds 5 to caller",
      "Leaves caller unchanged",
      "Deletes caller",
      "Makes it global"
    ],
    "answer": "Leaves caller unchanged",
    "explanation": "التمرير بالقيمة (Pass by value) يرسل نسخة مستقلة من المتغير للدالة، لذلك يبقى المتغير الأصلي لدى المستدعي دون تغيير."
  },
  {
    "id": 77,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "77. For int x=9; int* p=&x;, what does cout << *p; print?",
    "options": [
      "Address of p",
      "Address of x",
      "Pointer size",
      "9"
    ],
    "answer": "9",
    "explanation": "العامل * يقوم بإزالة الإشارة من المؤشر p الذي يشير إلى x، فيطبع قيمة x وهي 9."
  },
  {
    "id": 78,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "78. What does a dangling pointer refer to?",
    "options": [
      "An uninitialized integer",
      "Memory no longer valid",
      "A global address",
      "A nullptr only"
    ],
    "answer": "Memory no longer valid",
    "explanation": "المؤشر المتدلي (Dangling pointer) هو مؤشر لا يزال يحتفظ بعنوان ذاكرة لم تعد صالحة (مثل ذاكرة حُرِّرت بـ delete)."
  },
  {
    "id": 79,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "79. The last node of a linked list uses pointers to point to ……..",
    "options": [
      "Data",
      "Null",
      "Rear",
      "No one"
    ],
    "answer": "Null",
    "explanation": "آخر عقدة في القائمة المتصلة المفردة تجعل مؤشر next الخاص بها يشير إلى Null (nullptr) للإشارة إلى نهاية القائمة."
  },
  {
    "id": 80,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "80. What is wrong with queue<int> q; cout<<q.front(); when q is empty?",
    "options": [
      "Returns 0",
      "Undefined behavior: empty queue access",
      "Automatically creates node",
      "Returns nullptr"
    ],
    "answer": "Undefined behavior: empty queue access",
    "explanation": "استدعاء front() على طابور فارغ يمثل سلوكاً غير معرّف (Undefined behavior) بسبب الوصول إلى عنصر غير موجود."
  },
  {
    "id": 81,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "81. Which end receives a new item in a FIFO queue?",
    "options": [
      "Front",
      "Rear",
      "Both simultaneously",
      "Middle"
    ],
    "answer": "Rear",
    "explanation": "العنصر الجديد يدخل دائماً من جهة المؤخرة (Rear) في طابور FIFO."
  },
  {
    "id": 82,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "82. Which set contains only standard stack operations?",
    "options": [
      "Push, Pop, Peek",
      "Enqueue, Dequeue, Rear",
      "Insert, Sort, Search",
      "Front, Rear, Enqueue"
    ],
    "answer": "Push, Pop, Peek",
    "explanation": "العمليات القياسية الخاصة بالمكدس حصراً هي Push وPop وPeek."
  },
  {
    "id": 83,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "83. Which is a valid function prototype?",
    "options": [
      "int compute(int x);",
      "int compute(int x) {} ;",
      "compute int(x);",
      "prototype compute(int);"
    ],
    "answer": "int compute(int x);",
    "explanation": "النموذج الأولي الصحيح للدالة (Function prototype) يذكر نوع الإرجاع واسمها وقائمة معاملاتها متبوعة بفاصلة منقوطة دون جسم الدالة: int compute(int x);."
  },
  {
    "id": 84,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "84. In a circular queue of capacity 5, what is (rear+1)%5 when rear=4?",
    "options": [
      "5",
      "4",
      "0",
      "1"
    ],
    "answer": "0",
    "explanation": "باقي القسمة (4 + 1) % 5 يساوي 5 % 5 = 0، فيلتف المؤشر الدائري لبداية المصفوفة."
  },
  {
    "id": 85,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "85. What is wrong with int* p=nullptr; cout<<&p;?",
    "options": [
      "No problem",
      "Memory address of null pointer",
      "Pointer cannot be declared",
      "cout requires float"
    ],
    "answer": "Memory address of null pointer",
    "explanation": "بحسب مفتاح الـ PDF الإجابة B؛ لكن تقنياً في ++C طباعة &p صحيحة تماماً ولا خطأ فيها (A: No problem) لأنها تطبع عنوان المتغير p نفسه في الذاكرة وليس فك إشارة nullptr (*p)."
  },
  {
    "id": 86,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "86. Which statement correctly releases int* a=new int[6];?",
    "options": [
      "delete a;",
      "delete[] a;",
      "free[] a;",
      "erase a;"
    ],
    "answer": "delete[] a;",
    "explanation": "لتحرير مصفوفة ديناميكية حُجزت باستخدام new int[6] يجب استخدام الصيغة delete[] a;."
  },
  {
    "id": 87,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "87. What is the worst-case time complexity of sequential search in an array of n elements?",
    "options": [
      "O(1)",
      "O(log n)",
      "O(n)",
      "O(n²)"
    ],
    "answer": "O(n)",
    "explanation": "في أسوأ حالة للبحث التسلسلي، قد نضطر لفحص جميع عناصر المصفوفة البالغ عددها n، فالتعقيد الزمني هو O(n)."
  },
  {
    "id": 88,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "88. Which of the following asymptotic efficiency classes grows the fastest as input size increases?",
    "options": [
      "Quadratic O(n²)",
      "Exponential O(2^n)",
      "Log-linear O(n log n)",
      "Cubic O(n³)"
    ],
    "answer": "Exponential O(2^n)",
    "explanation": "التعقيد الأسي O(2^n) ينمو أسرع بكثير من كثيرات الحدود (O(n²), O(n³)) ومن O(n log n) مع زيادة حجم المدخلات."
  },
  {
    "id": 89,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "89. What connects a singly linked node to its successor?",
    "options": [
      "Data field",
      "Next pointer",
      "Count variable",
      "Array index"
    ],
    "answer": "Next pointer",
    "explanation": "المؤشر next داخل كل عقدة هو ما يربطها بالعقدة التي تليها في القائمة المتصلة المفردة."
  },
  {
    "id": 90,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "90. Which data structure principle does a Queue follow?",
    "options": [
      "LIFO (Last In, First Out)",
      "FIFO (First In, First Out)",
      "FILO (First In, Last Out)",
      "Random Order"
    ],
    "answer": "FIFO (First In, First Out)",
    "explanation": "الطابور (Queue) يعمل بمبدأ FIFO أي أول عنصر يدخل هو أول عنصر يخرج."
  },
  {
    "id": 91,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "91. Which operator accesses a member of a struct object (not a pointer)?",
    "options": [
      ".",
      ";",
      "&",
      "*"
    ],
    "answer": ".",
    "explanation": "يُستخدم معامل النقطة (.) للوصول إلى أعضاء كائن struct مباشر (وليس مؤشراً)."
  },
  {
    "id": 92,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "92. What is wrong with stack<int> s; s.pop(); when s is empty?",
    "options": [
      "Safe no-op",
      "Violates stack precondition",
      "Always throws std::out_of_range",
      "Adds zero"
    ],
    "answer": "Violates stack precondition",
    "explanation": "تنفيذ pop() على مكدس فارغ ينتهك الشرط المسبق (Precondition) للعملية (ويسبب سلوكاً غير معرّف في std::stack)."
  },
  {
    "id": 93,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "93. What causes false-full in a simple noncircular array queue?",
    "options": [
      "Rear reaches last index while earlier slots are unused",
      "Front is zero",
      "Every slot occupied",
      "Queue is linked"
    ],
    "answer": "Rear reaches last index while earlier slots are unused",
    "explanation": "تحدث مشكلة الامتلاء الكاذب (False-full) في الطابور غير الدائري عندما يصل rear إلى آخر فهرس بينما توجد خانات فارغة مهدرة في بداية المصفوفة بعد عمليات حذف سابقة."
  },
  {
    "id": 94,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "94. What does a nullptr represent in C++?",
    "options": [
      "A pointer that points to the first element of an array.",
      "A reserved pointer that does not point to any valid memory location",
      "An uninitialized pointer containing a random memory address.",
      "A pointer linked to a global variable."
    ],
    "answer": "A reserved pointer that does not point to any valid memory location",
    "explanation": "القيمة nullptr تمثل مؤشراً محجوزاً في ++C لا يشير إلى أي موقع صالح في الذاكرة."
  },
  {
    "id": 95,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "95. What is the result of stack<int> s; s.push(4); s.push(9); cout<<s.top();?",
    "options": [
      "4",
      "9",
      "13",
      "Error"
    ],
    "answer": "9",
    "explanation": "بعد دفع 4 ثم 9، تصبح 9 في قمة المكدس وتُطبع بواسطة s.top()."
  },
  {
    "id": 96,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "96. Given void update(int& x){x*=2;} and int k=6; update(k); what is k?",
    "options": [
      "3",
      "6",
      "12",
      "Undefined"
    ],
    "answer": "12",
    "explanation": "بما أن x مُمرَّر بالمرجع (int& x)، فإن ضرب x في 2 يعدّل المتغير k مباشرةً فتصبح قيمته 12."
  },
  {
    "id": 97,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "97. What is the Big-O complexity of 4*n*n + 10*n + 7?",
    "options": [
      "O(1)",
      "O(n)",
      "O(n²)",
      "O(2^n)"
    ],
    "answer": "O(n²)",
    "explanation": "الحد المسيطر في 4n² + 10n + 7 هو n²، لذا التعقيد الزمني هو O(n²)."
  },
  {
    "id": 98,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "98. When converting decimal 10 to binary by pushing remainders, what is popped in order?",
    "options": [
      "0101",
      "1010",
      "1001",
      "1100"
    ],
    "answer": "1010",
    "explanation": "باقي القسمة المتتالية للعدد 10 على 2 هو: 0، ثم 1، ثم 0، ثم 1 (تُدفع بهذا الترتيب)، وعند إخراجها من المكدس بالعكس تظهر 1010."
  },
  {
    "id": 99,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "99. Which two common representations implement a queue?",
    "options": [
      "Trees and heaps",
      "Graphs and tries",
      "Arrays and linked lists",
      "Only arrays"
    ],
    "answer": "Arrays and linked lists",
    "explanation": "أشهر طريقتين لتنفيذ الطابور (Queue) هما المصفوفات (Arrays) والقوائم المتصلة (Linked lists)."
  },
  {
    "id": 100,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "100. What does cout << floor(7.8); display (with <cmath>)?",
    "options": [
      "8",
      "7",
      "7.8",
      "0"
    ],
    "answer": "7",
    "explanation": "الدالة floor(7.8) تُقرّب العدد للأسفل إلى أكبر عدد صحيح أصغر منه أو يساويه، فتطبع 7."
  },
  {
    "id": 101,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "101. Which statement about std::priority_queue<int> is true by default?",
    "options": [
      "top() gives smallest",
      "top() gives largest",
      "It preserves arrival order for ties",
      "pop() returns an int"
    ],
    "answer": "top() gives largest",
    "explanation": "افتراضياً في ++C، يعمل std::priority_queue<int> كـ Max-Heap، أي أن top() يُرجع أكبر عنصر."
  },
  {
    "id": 102,
    "type": "tf",
    "category": "True / False",
    "question": "102. If the stack is not empty, PUSH operation must be executed. True or False?",
    "options": [
      "True",
      "False"
    ],
    "answer": "False",
    "explanation": "خطأ (False)؛ عدم خلو المكدس لا يُجبر البرنامج على تنفيذ PUSH."
  },
  {
    "id": 103,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "103. Which index is invalid for int values[7];?",
    "options": [
      "0",
      "3",
      "6",
      "7"
    ],
    "answer": "7",
    "explanation": "مصفوفة بحجم 7 عناصر فهارسها الصالحة من 0 إلى 6، لذا الفهرس 7 خارج الحدود وغير صالح."
  },
  {
    "id": 104,
    "type": "mcq",
    "category": "Structs & Functions",
    "question": "104. Which operator is used to refer to specific members of a structure variable in C++?",
    "options": [
      "Arrow operator (->)",
      "Dot operator (.)",
      "Asterisk operator (*)",
      "Scope resolution operator (::)"
    ],
    "answer": "Dot operator (.)",
    "explanation": "معامل النقطة (.) يُستخدم للوصول إلى أعضاء متغير struct في ++C."
  },
  {
    "id": 105,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "105. What is the complexity of for(int i=1;i<n;i*=2) cout<<i;?",
    "options": [
      "O(n)",
      "O(n²)",
      "O(log n)",
      "O(1)"
    ],
    "answer": "O(log n)",
    "explanation": "بما أن المتغير i يتضاعف في كل دورة (i *= 2)، فإن عدد التكرارات ينمو لوغاريتمياً O(log n)."
  },
  {
    "id": 106,
    "type": "mcq",
    "category": "C++ & Arrays",
    "question": "106. Which header supplies std::sqrt?",
    "options": [
      "<vector>",
      "<cmath>",
      "<stack>",
      "<queue>"
    ],
    "answer": "<cmath>",
    "explanation": "تتوفر الدالة std::sqrt داخل ملف الترويسة القياسي <cmath>."
  },
  {
    "id": 107,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "107. cout << *p << endl; // when running this command, it will display ……….",
    "options": [
      "Address of p",
      "Content of p",
      "Address pointed by p",
      "Content pointed by p"
    ],
    "answer": "Content pointed by p",
    "explanation": "الأمر cout << *p يفك إشارة المؤشر p ويطبع المحتوى (القيمة) المخزن في العنوان الذي يشير إليه p."
  },
  {
    "id": 108,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "108. To de-queue a node from a queue linked list, ………",
    "options": [
      "Delete the rear",
      "Delete the front",
      "Delete the pointer",
      "All"
    ],
    "answer": "Delete the front",
    "explanation": "حذف عنصر (de-queue) من طابور قائم على قائمة متصلة يتم بحذف العقدة الموجودة في المقدمة (Front)."
  },
  {
    "id": 109,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "109. What is the effect of Node* n=new Node{7,head}; head=n;?",
    "options": [
      "Appends 7",
      "Inserts 7 at head",
      "Deletes head",
      "Sorts list"
    ],
    "answer": "Inserts 7 at head",
    "explanation": "تُنشئ التعليمة عقدة جديدة قيمتها 7 ومؤشرها next يشير للرأس القديم، ثم تجعل head يشير لها فتُدرج 7 في بداية القائمة."
  },
  {
    "id": 110,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "110. The both options of queue ADT are …….",
    "options": [
      "Linked Lists",
      "Linked Chains",
      "Arrays",
      "a and c"
    ],
    "answer": "a and c",
    "explanation": "خيارا تنفيذ Queue ADT الأساسيان هما القوائم المتصلة (a: Linked Lists) والمصفوفات (c: Arrays)، أي a and c."
  },
  {
    "id": 111,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "111. What is a main advantage of a doubly linked list?",
    "options": [
      "No pointer overhead",
      "Can traverse both directions",
      "Constant-time search by value",
      "Contiguous storage"
    ],
    "answer": "Can traverse both directions",
    "explanation": "الميزة الأساسية للقائمة المتصلة المزدوجة هي إمكانية المرور (Traversal) في كلا الاتجاهين للأمام والخلف."
  },
  {
    "id": 112,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "112. What is printed by queue<int> q; q.push(5); q.push(8); cout<<q.front();?",
    "options": [
      "5",
      "8",
      "13",
      "Error"
    ],
    "answer": "5",
    "explanation": "بعد دفع 5 ثم 8، يبقى أقدم عنصر (5) في مقدمة الطابور، لذا يطبع q.front() الرقم 5."
  },
  {
    "id": 113,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "113. What is the traversal time for a singly linked list of n nodes?",
    "options": [
      "O(1)",
      "O(log n)",
      "O(n)",
      "O(n²)"
    ],
    "answer": "O(n)",
    "explanation": "المرور على كافة عقد قائمة متصلة مفردة طولها n يستغرق وقتاً خطياً O(n)."
  },
  {
    "id": 114,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "114. What is printed by stack<int> s; s.push(2); s.push(7); s.pop(); cout<<s.top();?",
    "options": [
      "2",
      "7",
      "9",
      "Nothing"
    ],
    "answer": "2",
    "explanation": "دفع 2 ثم 7 ثم pop() يحذف 7، فتبقى القيمة 2 على القمة ويطبع s.top() الرقم 2."
  },
  {
    "id": 115,
    "type": "mcq",
    "category": "Stack ADT",
    "question": "115. What is the minimum number of pops to empty a stack containing five items?",
    "options": [
      "1",
      "4",
      "5",
      "6"
    ],
    "answer": "5",
    "explanation": "كل عملية pop تزيل عنصراً واحداً فقط، لذا لإفراغ مكدس فيه 5 عناصر نحتاج على الأقل 5 عمليات pop."
  },
  {
    "id": 116,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "116. In a linear array implementation of a queue, what is the \"False Full\" indication problem?",
    "options": [
      "The array runs out of memory because elements are stored on the heap.",
      "The rear pointer reaches the end of the array even though empty spaces exist at the beginning due to prior deletions",
      "The front pointer overtakes the rear pointer during an enqueue operation.",
      "The queue rejects new elements when it is only half full."
    ],
    "answer": "The rear pointer reaches the end of the array even though empty spaces exist at the beginning due to prior deletions",
    "explanation": "مشكلة False Full تحدث عندما يصل مؤشر rear لنهاية المصفوفة الخطية رغم وجود مساحات فارغة في البداية بسبب عمليات حذف سابقة."
  },
  {
    "id": 117,
    "type": "mcq",
    "category": "Pointers & Memory",
    "question": "117. After delete p; what should be avoided until p is assigned a valid address?",
    "options": [
      "Assigning nullptr",
      "Dereferencing p",
      "Reassigning p",
      "Comparing p with nullptr"
    ],
    "answer": "Dereferencing p",
    "explanation": "بعد delete p; يصبح p مؤشراً متدلياً ويجب تجنب فك الإشارة إليه (Dereferencing *p) حتى يُسند له عنوان صالح جديد أو nullptr."
  },
  {
    "id": 118,
    "type": "mcq",
    "category": "Linked Lists",
    "question": "118. For Node* head=nullptr;, what is the initial list length?",
    "options": [
      "0",
      "1",
      "-1",
      "Unknown"
    ],
    "answer": "0",
    "explanation": "عندما يكون head = nullptr، فالقائمة فارغة تماماً وطولها الابتدائي 0."
  },
  {
    "id": 119,
    "type": "mcq",
    "category": "Complexity Analysis",
    "question": "119. What is the complexity of two nested loops each running n times?",
    "options": [
      "O(log n)",
      "O(n)",
      "O(n²)",
      "O(2^n)"
    ],
    "answer": "O(n²)",
    "explanation": "حلقتان متداخلتان تدور كل منهما n مرة تنفذان n × n خطوة، أي تعقيد زمني O(n²)."
  },
  {
    "id": 120,
    "type": "mcq",
    "category": "Queue ADT",
    "question": "120. In a priority queue where larger numbers mean higher priority, which item is removed first: A(2), B(8), C(5)?",
    "options": [
      "A",
      "B",
      "C",
      "Cannot know"
    ],
    "answer": "B",
    "explanation": "بما أن الرقم الأكبر يمثل أولوية أعلى، فإن B(8) هو الأعلى أولوية ويُحذف أولاً."
  },
  {
    "id": 121,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "121. What error occurs in the following linked-list code?\nstruct Node { int data; Node* next; };\nNode* head = new Node{11, nullptr};\ndelete head;\ncout << head->data;",
    "options": [
      "The node has no next pointer",
      "The code accesses a deleted object through a dangling pointer",
      "delete only works with arrays",
      "head automatically becomes nullptr"
    ],
    "answer": "The code accesses a deleted object through a dangling pointer",
    "explanation": "بعد delete head; يصبح head مؤشراً متدلياً (Dangling pointer)، ومحاولة قراءة head->data تصل إلى كائن تم حذفه."
  },
  {
    "id": 122,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "122. What is the output of the following queue operations?\nqueue<int> q;\nq.push(12);\nq.push(25);\nq.push(31);\nq.pop();\ncout << q.front();",
    "options": [
      "12",
      "25",
      "31",
      "Queue is empty"
    ],
    "answer": "25",
    "explanation": "تُضاف العناصر بالترتيب 12 ثم 25 ثم 31، فتحذف pop() أول عنصر (12) ويبقى 25 في المقدمة q.front()."
  },
  {
    "id": 123,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "123. Assume the required headers and using namespace std. What is printed?\nqueue<int> q;\nq.push(4);\nq.push(7);\nq.push(10);\nq.pop();\nq.push(13);\ncout << q.front() << \" \" << q.back();",
    "options": [
      "4 13",
      "7 13",
      "7 10",
      "13 7"
    ],
    "answer": "7 13",
    "explanation": "تُضاف 4 و7 و10 ثم تُحذف 4 ثم تُضاف 13، فيصبح الطابور [7, 10, 13] وتُطبع المقدمة والمؤخرة: 7 13."
  },
  {
    "id": 124,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "124. What is the output of this linked-list traversal?\nstruct Node { int data; Node* next; };\nNode* third = new Node{9, nullptr};\nNode* second = new Node{5, third};\nNode* head = new Node{2, second};\nfor (Node* p = head; p != nullptr; p = p->next)\n    cout << p->data << \" \";",
    "options": [
      "9 5 2",
      "2 5 9",
      "2 9 5",
      "Infinite loop"
    ],
    "answer": "2 5 9",
    "explanation": "القائمة مرتبطة بالترتيب head(2) → second(5) → third(9) → nullptr، فيطبع التكرار القيم: 2 5 9."
  },
  {
    "id": 125,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "125. What is printed by the following code?\nstack<char> s;\nfor (char c : string(\"DOG\")) s.push(c);\nwhile (!s.empty()) {\n    cout << s.top();\n    s.pop();\n}",
    "options": [
      "DOG",
      "GOD",
      "DGO",
      "OGD"
    ],
    "answer": "GOD",
    "explanation": "تُدفع الأحرف D ثم O ثم G إلى المكدس، وعند إخراجها بترتيب LIFO تُطبع معكوسة: GOD."
  },
  {
    "id": 126,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "126. Which statement identifies the error in this C++ code?\nstruct Node {\n    int data;\n    Node* next;\n}\nint main() { return 0; }",
    "options": [
      "The next pointer cannot be in a struct",
      "The struct declaration needs a semicolon after }",
      "A struct cannot contain int",
      "main must return void"
    ],
    "answer": "The struct declaration needs a semicolon after }",
    "explanation": "ينقص تعريف struct Node فاصلة منقوطة (;) بعد قوس الإغلاق }، وهذا خطأ ترجمة (Syntax error)."
  },
  {
    "id": 127,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "127. What is the problem with this code?\nqueue<int> q;\nq.push(17);\nq.pop();\ncout << q.front();",
    "options": [
      "q.pop() cannot remove integers",
      "front() is called on an empty queue",
      "The queue must be sorted",
      "q.push(17) is invalid"
    ],
    "answer": "front() is called on an empty queue",
    "explanation": "بعد push(17) ثم pop() يصبح الطابور فارغاً، واستدعاء q.front() حينئذ يقرأ من طابور فارغ (سلوك غير معرّف)."
  },
  {
    "id": 128,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "128. What is printed by this C++ code?\nstack<int> s;\ns.push(6);\ns.push(14);\ns.push(9);\ns.pop();\ncout << s.top();",
    "options": [
      "6",
      "14",
      "9",
      "Compilation error"
    ],
    "answer": "14",
    "explanation": "دفع 6 ثم 14 ثم 9 ثم pop() يزيل آخر عنصر (9)، فتبقى 14 في القمة وتُطبع 14."
  },
  {
    "id": 129,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "129. Assume the required headers and using namespace std. What does this\ncode print?\nstruct Node { int data; Node* next; };\nNode* head = new Node{8, nullptr};\nhead = new Node{3, head};\ncout << head->next->data;",
    "options": [
      "3",
      "8",
      "A memory address",
      "Compilation error"
    ],
    "answer": "8",
    "explanation": "أُنشئت عقدة 8 أولاً ثم أُدرجت عقدة 3 قبلها فأصبح head يشير لـ 3 وhead->next يشير لـ 8، لذا يُطبع 8."
  },
  {
    "id": 130,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "130. What is the logical error in this linked-list insertion code?\nstruct Node { int data; Node* next; };\nNode* head = new Node{4, nullptr};\nNode* n = new Node{7, nullptr};\nn->next = head;\ncout << head->data;",
    "options": [
      "new cannot allocate nodes",
      "The new node is not linked as the new head because head = n is missing",
      "n->next must always be nullptr",
      "head->data is invalid syntax"
    ],
    "answer": "The new node is not linked as the new head because head = n is missing",
    "explanation": "رُبط n->next بالرأس القديم، لكن الخطوة head = n; مفقودة فلم يصبح n هو الرأس الجديد للقائمة."
  },
  {
    "id": 131,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "131. What is printed after inserting a node at the beginning?\nstruct Node { int data; Node* next; };\nNode* head = new Node{18, nullptr};\nNode* n = new Node{7, head};\nhead = n;\ncout << head->data << \" \" << head->next->data;",
    "options": [
      "18 7",
      "7 18",
      "7 7",
      "Compilation error"
    ],
    "answer": "7 18",
    "explanation": "بعد إدراج 7 في البداية وتحديث head = n، يصبح head->data هو 7 وhead->next->data هو 18، فيُطبع 7 18."
  },
  {
    "id": 132,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "132. Which line correctly inserts n after the node pointed to by p?\nstruct Node { int data; Node* next; };\nNode* p = new Node{12, nullptr};\nNode* n = new Node{20, nullptr};\nn->next = p->next;\n// Insert the missing statement here",
    "options": [
      "p = n;",
      "n = p->next;",
      "p->next = n;",
      "p->next = nullptr;"
    ],
    "answer": "p->next = n;",
    "explanation": "بعد ربط العقدة الجديدة بما يلي p عبر n->next = p->next، يجب إكمال الربط بتوجيه p->next = n;."
  },
  {
    "id": 133,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "133. What is the result of this insertion-at-end code?\nstruct Node { int data; Node* next; };\nNode* head = new Node{4, nullptr};\nNode* tail = head;\ntail->next = new Node{9, nullptr};\ntail = tail->next;\ncout << head->next->data;",
    "options": [
      "4",
      "Undefined behavior",
      "Compilation error",
      "9"
    ],
    "answer": "9",
    "explanation": "كان tail يشير لنفس العقدة head، فأُنشئت عقدة 9 بعدهما مباشرة، لذلك head->next->data قيمتها 9."
  },
  {
    "id": 134,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "134. What is printed after deleting the first node?\nstruct Node { int data; Node* next; };\nNode* head = new Node{6, new Node{15, nullptr}};\nNode* old = head;\nhead = head->next;\ndelete old;\ncout << head->data;",
    "options": [
      "15",
      "6",
      "0",
      "Undefined behavior"
    ],
    "answer": "15",
    "explanation": "نُقل head للعقدة الثانية (15) وحُذفت العقدة الأولى (6) بأمان عبر old، فتُطبع قيمة head->data وهي 15."
  },
  {
    "id": 135,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "135. Which operation correctly deletes the node after p (assuming p and p->next are valid)?\nstruct Node { int data; Node* next; };\nNode* victim = p->next;\n// Choose the correct replacement",
    "options": [
      "delete p; p = victim;",
      "delete victim; p->next = victim->next;",
      "p->next = victim->next; delete victim;",
      "p->next = nullptr; delete p;"
    ],
    "answer": "p->next = victim->next; delete victim;",
    "explanation": "يجب أولاً تخطي العقدة المحذوفة بتحديث p->next = victim->next; قبل تنفيذ delete victim; لتجنب قراءة مؤشر بعد الحذف."
  },
  {
    "id": 136,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "136. Which statement identifies the error when deleting the last node?\nstruct Node { int data; Node* next; };\nNode* head = new Node{2, new Node{5, nullptr}};\nNode* p = head;\nwhile (p->next != nullptr) p = p->next;\ndelete p;\ncout << head->next->data;",
    "options": [
      "The while loop never terminates",
      "The final node is deleted but the predecessor's next pointer remains dangling",
      "The delete statement is a syntax error",
      "head becomes nullptr automatically"
    ],
    "answer": "The final node is deleted but the predecessor's next pointer remains dangling",
    "explanation": "الحلقة تتوقف عند العقدة الأخيرة فتحذفها، لكن مؤشر next في العقدة السابقة (head->next) يبقى يشير لذاكرة محذوفة (مؤشر متدلي)."
  },
  {
    "id": 137,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "137. What is the output of these stack operations?\nstack<int> s;\ns.push(3);\ns.push(8);\ns.push(11);\ns.pop();\ns.push(5);\ncout << s.top();",
    "options": [
      "11",
      "8",
      "3",
      "5"
    ],
    "answer": "5",
    "explanation": "تتبع العمليات: push(3) ثم push(8) ثم push(11) ← [3, 8, 11]، ثم pop() يزيل 11 ← [3, 8]، ثم push(5) ← [3, 8, 5]، فتكون قمة المكدس 5. (تنبيه: مفتاح إجابات الـ PDF ص24 يسجلها خطأً A أي 11، بينما الإجابة الصحيحة فعلياً عند تنفيذ الكود هي D أي 5)."
  },
  {
    "id": 138,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "138. What is the issue in this stack implementation?\nconst int CAP = 2;\nint a[CAP], top = -1;\na[++top] = 10;\na[++top] = 20;\na[++top] = 30;",
    "options": [
      "The third insertion writes beyond the array bounds",
      "The array is empty",
      "The value of top remains -1",
      "The code must use a queue"
    ],
    "answer": "The third insertion writes beyond the array bounds",
    "explanation": "سعة المصفوفة CAP = 2 (الفهارس الصالحة 0 و1 فقط)، لذا الإدخال الثالث (30) عند الفهرس 2 يكتب خارج حدود المصفوفة (Stack Overflow)."
  },
  {
    "id": 139,
    "type": "mcq",
    "category": "Code Tracing & Debugging",
    "question": "139. What is printed by this queue code?\nqueue<int> q;\nq.push(21);\nq.push(34);\nq.push(55);\nq.pop();\ncout << q.front() + q.back();",
    "options": [
      "76",
      "55",
      "89",
      "34"
    ],
    "answer": "89",
    "explanation": "بعد إدخال 21 و34 و55 وحذف 21، يصبح front = 34 وback = 55، ومجموعهما 34 + 55 = 89."
  }
];
