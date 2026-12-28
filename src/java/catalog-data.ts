// Generated from authored modules by scripts/build-java-index.ts.
export const MODULES=[
  {
    "id": "foundations",
    "title": "Java для первого робота",
    "subtitle": "Типы, условия, циклы и методы",
    "description": "Самостоятельно написать небольшую Java-функцию, проверить границы и объяснить её результат.",
    "quizQuestions": 24,
    "lessons": [
      [
        "java-values",
        "Первая программа и значения"
      ],
      [
        "java-conditions",
        "Условия и границы"
      ],
      [
        "java-loops",
        "Повторение и накопление"
      ],
      [
        "java-methods",
        "Метод как проверяемый контракт"
      ]
    ]
  },
  {
    "id": "teleop",
    "title": "Первый TeleOp",
    "subtitle": "От команды водителя к управлению механизмом",
    "description": "Разделить жизненный цикл OpMode, чтение gamepad, команду исполнительному устройству и наблюдение через telemetry.",
    "quizQuestions": 24,
    "lessons": [
      [
        "teleop-lifecycle",
        "Init, Start, Loop и Stop"
      ],
      [
        "teleop-gamepad",
        "Gamepad: знак, порог и режим"
      ],
      [
        "teleop-actuators",
        "Мотор, сервопривод и нажатие"
      ],
      [
        "teleop-check",
        "Проверка первого TeleOp"
      ]
    ]
  },
  {
    "id": "autonomous",
    "title": "Первый autonomous",
    "subtitle": "Последовательность, которую можно остановить",
    "description": "Построить учебную автономную последовательность с состояниями, энкодером, датчиком и таймаутом. Проверить границы до переноса в FTC SDK.",
    "quizQuestions": 24,
    "lessons": [
      [
        "auto-states",
        "Состояния программы"
      ],
      [
        "auto-encoders",
        "Энкодеры и допуск"
      ],
      [
        "auto-sensors",
        "Датчик и таймаут"
      ],
      [
        "auto-project",
        "Мини-проект: автономный подъезд"
      ]
    ]
  }
] as const;
