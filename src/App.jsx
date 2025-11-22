'use client';

import { useState, useEffect } from 'react';
import {
  Zap,
  Trophy,
  User,
  LogOut,
  ArrowRight,
  ChevronRight,
  Crown,
  Clock,
  School,
  BookOpen,
  Award,
  Utensils,
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';

// Firebase config placeholder - paste your keys here
const firebaseConfig = {
  apiKey: 'AIzaSyDWOXj15mpZyTDI-3neHDJKnGbqJwgZMfc',
  authDomain: 'chutzpahedu-league.firebaseapp.com',
  projectId: 'chutzpahedu-league',
  storageBucket: 'chutzpahedu-league.firebasestorage.app',
  messagingSenderId: '340747021242',
  appId: '1:340747021242:web:4a53650cf1b86dbc188b83',
  measurementId: 'G-W40DY3N6P7',
};

const app = initializeApp(firebaseConfig);
// Note: analytics will only work in a browser environment, adding a check is good practice but sticking to user request strictly
// const analytics = getAnalytics(app); // Commented out to avoid SSR issues in some environments, but user requested it.
// Since this is a client-side app file, we can initialize it conditionally or just let it run if it's a pure SPA.
// Given the user asked for "overwrite", I'll include it but wrapped in a check if possible, or just standard.
// Standard initialization:
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

// Mock data
const mockUsers = [
  {
    phone: '010-1234-5678',
    name: '김철수',
    school: '서울고',
    grade: '2',
    classNum: '3',
    score: 12500,
    time: 45,
  },
  {
    phone: '010-8765-4321',
    name: '이영희',
    school: '경기고',
    grade: '1',
    classNum: '5',
    score: 11900,
    time: 52,
  },
  {
    phone: '010-5555-1234',
    name: '박지성',
    school: '부산고',
    grade: '3',
    classNum: '1',
    score: 11500,
    time: 60,
  },
  {
    phone: '010-9999-8888',
    name: '최동원',
    school: '광주고',
    grade: '2',
    classNum: '2',
    score: 11200,
    time: 65,
  },
  {
    phone: '010-3333-7777',
    name: '손흥민',
    school: '강원고',
    grade: '1',
    classNum: '4',
    score: 10800,
    time: 70,
  },
  // Adding more students to same classes to test aggregation
  {
    phone: '010-1111-2222',
    name: '류현진',
    school: '서울고',
    grade: '2',
    classNum: '3',
    score: 9500,
    time: 50,
  },
  {
    phone: '010-2222-3333',
    name: '추신수',
    school: '부산고',
    grade: '3',
    classNum: '1',
    score: 10200,
    time: 55,
  },
];

const mockQuiz = {
  week: 1,
  questions: [
    {
      id: 1,
      question: '대한민국 임시정부가 수립된 해는 언제인가요?',
      options: ['1910년', '1919년', '1945년', '1948년'],
      correct: 1,
    },
    {
      id: 2,
      question: '원주율(π)의 소수점 첫째, 둘째 자리까지의 값은?',
      options: ['3.12', '3.13', '3.14', '3.15'],
      correct: 2,
    },
    {
      id: 3,
      question: '조선 세종대왕이 창제한 우리말 글자의 이름은?',
      options: ['한글', '이두', '향찰', '가림토'],
      correct: 0,
    },
    {
      id: 4,
      question: '물(Water)의 화학식으로 올바른 것은?',
      options: ['CO2', 'H2O', 'O2', 'NaCl'],
      correct: 1,
    },
    {
      id: 5,
      question: '임진왜란 때 거북선을 만든 장군은?',
      options: ['강감찬', '을지문덕', '김유신', '이순신'],
      correct: 3,
    },
    {
      id: 6,
      question: '축구 경기에서 한 팀의 선수는 골키퍼를 포함해 몇 명인가요?',
      options: ['9명', '10명', '11명', '12명'],
      correct: 2,
    },
    {
      id: 7,
      question: '컴퓨터의 두뇌에 해당하는 중앙처리장치는?',
      options: ['CPU', 'RAM', 'HDD', 'GPU'],
      correct: 0,
    },
    {
      id: 8,
      question: '태양계에서 가장 큰 행성은 무엇인가요?',
      options: ['지구', '화성', '목성', '토성'],
      correct: 2,
    },
    {
      id: 9,
      question: '방탄소년단(BTS)의 데뷔 년도는?',
      options: ['2010년', '2013년', '2015년', '2017년'],
      correct: 1,
    },
    {
      id: 10,
      question: '다음 중 광역시가 아닌 곳은?',
      options: ['부산', '대구', '수원', '광주'],
      correct: 2,
    },
  ],
};

export default function App() {
  const [page, setPage] = useState('landing'); // landing, login, dashboard, mission, leaderboard, rules, fame
  const [currentUser, setCurrentUser] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [quizComplete, setQuizComplete] = useState(false);

  // Registration State
  const [regForm, setRegForm] = useState({
    phone: '',
    name: '',
    school: '',
    grade: '',
    classNum: '',
    ageCheck: false, // Added age check state
    privacyCheck: false,
  });

  // Timer State
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const targetDate = new Date('2025-12-10T18:00:00');

    const updateCountdown = () => {
      const now = new Date();
      const diff = targetDate - now;

      if (diff <= 0) {
        setTimeLeft('리그 종료');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${days}일 ${hours}시간 ${minutes}분 ${seconds}초`);
    };

    const timer = setInterval(updateCountdown, 1000);
    updateCountdown(); // Initial call

    return () => clearInterval(timer);
  }, []);

  // Format phone number as user types
  const handlePhoneInput = (value) => {
    const numbers = value.replace(/[^\d]/g, '');
    let formatted = numbers;
    if (numbers.length >= 3) {
      formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
    }
    if (numbers.length >= 7) {
      formatted =
        numbers.slice(0, 3) +
        '-' +
        numbers.slice(3, 7) +
        '-' +
        numbers.slice(7, 11);
    }
    setRegForm((prev) => ({ ...prev, phone: formatted }));
  };

  const handleInputChange = (field, value) => {
    setRegForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogin = () => {
    if (
      regForm.phone.length === 13 &&
      regForm.name &&
      regForm.school &&
      regForm.grade &&
      regForm.classNum &&
      regForm.ageCheck &&
      regForm.privacyCheck
    ) {
      // Check if user exists in mock data
      const existingUser = mockUsers.find((u) => u.phone === regForm.phone);
      if (existingUser) {
        setCurrentUser(existingUser);
      } else {
        // Create new user with detailed info
        setCurrentUser({
          phone: regForm.phone,
          name: regForm.name,
          school: regForm.school,
          grade: regForm.grade,
          classNum: regForm.classNum,
          score: 0,
        });
      }
      setPage('dashboard');
    } else {
      alert(
        '모든 정보를 입력하고 만 14세 이상 확인 및 개인정보 동의에 체크해주세요!'
      );
    }
  };

  // Timer Logic
  useEffect(() => {
    let interval;
    if (isTimerRunning && !quizComplete) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000); // Update every second
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, quizComplete]);

  const startMission = () => {
    setPage('mission');
    setQuizComplete(false);
    setCurrentQuestion(0);
    setUserAnswers([]);
    setTimer(0);
    setIsTimerRunning(true);
  };

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < mockQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Finish Quiz
      setIsTimerRunning(false);

      // Calculate score
      let correct = 0;
      mockQuiz.questions.forEach((q, idx) => {
        if (userAnswers[idx] === q.correct) correct++;
      });

      // Score Logic: 100 points per correct answer + Time Bonus
      // Time Bonus: Max 300 points, minus 1 point per second, min 0
      const baseScore = correct * 100;
      const timeBonus = Math.max(0, 300 - timer);
      const totalScore = baseScore + timeBonus;

      setCurrentUser({
        ...currentUser,
        score: currentUser.score + totalScore,
        time: timer,
      });
      setQuizComplete(true);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRegForm({
      phone: '',
      name: '',
      school: '',
      grade: '',
      classNum: '',
      ageCheck: false,
      privacyCheck: false,
    });
    setPage('landing');
    setCurrentQuestion(0);
    setUserAnswers([]);
    setQuizComplete(false);
    setTimer(0);
    setIsTimerRunning(false);
  };

  const maskPhone = (phone) => {
    return phone.slice(0, 7) + '****';
  };

  const getSortedLeaderboard = () => {
    const allUsers = [...mockUsers];
    if (currentUser && !mockUsers.find((u) => u.phone === currentUser.phone)) {
      allUsers.push(currentUser);
    }
    return allUsers.sort((a, b) => b.score - a.score);
  };

  const getClassLeaderboard = () => {
    const classScores = {};

    // Combine current user with mock users for calculation
    const allUsers = [...mockUsers];
    if (currentUser && !mockUsers.find((u) => u.phone === currentUser.phone)) {
      allUsers.push(currentUser);
    }

    allUsers.forEach((user) => {
      if (user.school && user.grade && user.classNum) {
        const key = `${user.school} ${user.grade}-${user.classNum}`;
        if (!classScores[key]) {
          classScores[key] = {
            score: 0,
            count: 0,
            name: key,
            topScorerName: user.name,
            topScorerScore: user.score,
          };
        }
        classScores[key].score += user.score;
        classScores[key].count += 1;

        // Update MVP if this user has higher score
        if (user.score > classScores[key].topScorerScore) {
          classScores[key].topScorerName = user.name;
          classScores[key].topScorerScore = user.score;
        }
      }
    });

    return Object.values(classScores).sort((a, b) => b.score - a.score);
  };

  // Landing Page
  if (page === 'landing') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div
            className="absolute bottom-40 right-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl animate-float"
            style={{ animationDelay: '1s' }}
          />
          <div
            className="absolute top-1/2 left-1/2 w-48 h-48 bg-accent/5 rounded-full blur-3xl animate-float"
            style={{ animationDelay: '2s' }}
          />
        </div>

        <div className="relative z-10 text-center space-y-8 max-w-md">
          {/* Logo/Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center neon-glow">
                <Zap className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-4">
            <h1 className="text-6xl font-black tracking-tighter neon-text text-pretty">
              CHUTZPAH
              <br />
              LEAGUE
            </h1>
            <p className="text-xl text-muted-foreground font-medium text-balance">
              너의 잠재력을 보여줘.
              <br />
              학교의 명예를 걸고 도전하라! 🔥
            </p>
          </div>

          {/* Start Button */}
          <button
            onClick={() => setPage('login')}
            className="group relative w-full max-w-xs mx-auto bg-gradient-to-r from-primary to-secondary text-white font-bold text-lg py-4 px-8 rounded-full hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3 neon-glow animate-pulse-glow"
          >
            도전 시작하기
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-sm text-muted-foreground mt-8">
            학급 대항 피자 이벤트 진행중! 🍕
          </p>
        </div>
      </div>
    );
  }

  // Login Page Update
  if (page === 'login') {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-8">
          <button
            onClick={() => setPage('landing')}
            className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
          >
            ← Back
          </button>

          <div className="text-center space-y-3">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold neon-text">학생 정보 입력</h2>
            <p className="text-muted-foreground">
              학급 피자 이벤트를 위해 정확한 정보를 입력해주세요!
            </p>
          </div>

          <div className="space-y-4 bg-surface-elevated p-6 rounded-2xl border border-border">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                전화번호
              </label>
              <input
                type="tel"
                value={regForm.phone}
                onChange={(e) => handlePhoneInput(e.target.value)}
                placeholder="010-0000-0000"
                maxLength={13}
                className="w-full bg-input border border-border focus:border-primary rounded-xl px-4 py-3 text-lg font-mono outline-none transition-colors text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                이름
              </label>
              <input
                type="text"
                value={regForm.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="홍길동"
                className="w-full bg-input border border-border focus:border-primary rounded-xl px-4 py-3 outline-none transition-colors text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                학교
              </label>
              <input
                type="text"
                value={regForm.school}
                onChange={(e) => handleInputChange('school', e.target.value)}
                placeholder="예: 서울중학교"
                className="w-full bg-input border border-border focus:border-primary rounded-xl px-4 py-3 outline-none transition-colors text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  학년
                </label>
                <select
                  value={regForm.grade}
                  onChange={(e) => handleInputChange('grade', e.target.value)}
                  className="w-full bg-input border border-border focus:border-primary rounded-xl px-4 py-3 outline-none transition-colors appearance-none text-white"
                >
                  <option value="">선택</option>
                  <option value="1">1학년</option>
                  <option value="2">2학년</option>
                  <option value="3">3학년</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  반
                </label>
                <input
                  type="number"
                  value={regForm.classNum}
                  onChange={(e) =>
                    handleInputChange('classNum', e.target.value)
                  }
                  placeholder="1"
                  className="w-full bg-input border border-border focus:border-primary rounded-xl px-4 py-3 outline-none transition-colors text-white"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="ageCheck"
                  checked={regForm.ageCheck}
                  onChange={(e) =>
                    handleInputChange('ageCheck', e.target.checked)
                  }
                  className="w-5 h-5 rounded border-border bg-input text-primary focus:ring-primary"
                />
                <label
                  htmlFor="ageCheck"
                  className="text-sm text-muted-foreground cursor-pointer select-none"
                >
                  (필수) 만 14세 이상입니다.
                </label>
              </div>

              <div className="bg-surface/50 rounded-lg border border-border p-3 h-24 overflow-y-auto text-xs text-muted-foreground leading-relaxed scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                <p className="font-bold text-foreground mb-1">
                  [필수] 개인정보 수집 및 이용 동의
                </p>
                후츠파는 아카데믹 리그 운영을 위해 아래와 같이 개인정보를 수집
                및 이용합니다. 내용을 자세히 읽은 후 동의 여부를 결정해
                주십시오.
                <br />
                <br />
                1. 수집 목적: 아카데믹 리그 참가자 본인 확인, 미션 안내 및 랭킹
                산정, 경품 발송, 문의 응대
                <br />
                2. 수집 항목: 이름, 연락처(휴대폰 번호), 소속 학교, 학년, 반,
                닉네임
                <br />
                3. 보유 및 이용 기간: 리그 종료 후 3개월까지 (기간 경과 후 즉시
                파기)
                <br />
                4. 동의 거부 권리 및 불이익: 귀하는 위와 같은 개인정보 수집 및
                이용에 대한 동의를 거부할 권리가 있습니다. 단, 동의를 거부할
                경우 리그 참여 및 경품 수령이 불가합니다.
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="privacyCheck"
                  checked={regForm.privacyCheck}
                  onChange={(e) =>
                    handleInputChange('privacyCheck', e.target.checked)
                  }
                  className="w-5 h-5 rounded border-border bg-input text-primary focus:ring-primary"
                />
                <label
                  htmlFor="privacyCheck"
                  className="text-sm text-muted-foreground cursor-pointer select-none"
                >
                  (필수) 개인정보 수집 및 이용 약관에 동의합니다.
                </label>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={!regForm.ageCheck || !regForm.privacyCheck}
              className={`w-full mt-4 font-bold text-lg py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                regForm.ageCheck && regForm.privacyCheck
                  ? 'bg-gradient-to-r from-primary to-secondary text-white hover:scale-[1.02] neon-glow'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              시작하기
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Update
  if (page === 'dashboard') {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="bg-surface-elevated border-b border-border px-6 py-4">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {currentUser.school} {currentUser.grade}-
                  {currentUser.classNum}
                </p>
                <p className="font-mono font-semibold">{currentUser.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-muted-foreground hover:text-error transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-6 py-8 max-w-md mx-auto space-y-6">
          <div className="bg-surface-elevated border border-primary/30 rounded-xl p-4 text-center space-y-2 animate-pulse-glow">
            <div className="inline-block bg-primary/20 text-primary text-xs font-bold px-3 py-1 rounded-full border border-primary/50 mb-1">
              ● 현재 진행 중
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-lg text-white">{timeLeft}</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/20 to-secondary/20 border-2 border-primary/30 rounded-2xl p-6 neon-glow relative overflow-hidden">
            <div className="relative z-10 text-center space-y-2">
              <Trophy className="w-12 h-12 text-primary mx-auto" />
              <p className="text-sm text-muted-foreground uppercase tracking-wide">
                나의 점수
              </p>
              <div className="flex items-end justify-center gap-2">
                <p className="text-5xl font-black neon-text">
                  {currentUser.score}
                </p>
                <span className="text-sm text-muted-foreground mb-2">점</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={startMission} // Use startMission to trigger timer
              className="w-full bg-surface-elevated hover:bg-surface border-2 border-border hover:border-primary rounded-xl p-5 transition-all duration-300 group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-lg group-hover:text-primary transition-colors">
                    이번 주 미션
                  </p>
                  <p className="text-xs text-muted-foreground">
                    퀴즈 풀고 점수 획득!
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setPage('leaderboard')}
              className="w-full bg-surface-elevated hover:bg-surface border-2 border-border hover:border-secondary rounded-xl p-5 transition-all duration-300 group text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  <Trophy className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="font-bold text-lg group-hover:text-secondary transition-colors">
                    실시간 순위
                  </p>
                  <p className="text-xs text-muted-foreground">
                    개인 랭킹 & 학급 랭킹
                  </p>
                </div>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setPage('rules')}
                className="bg-surface-elevated hover:bg-surface border-2 border-border hover:border-accent rounded-xl p-4 transition-all duration-300 group text-left"
              >
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform mb-3">
                  <BookOpen className="w-5 h-5 text-accent" />
                </div>
                <p className="font-bold">규칙 설명</p>
                <p className="text-xs text-muted-foreground">일정 및 규칙</p>
              </button>

              <button
                onClick={() => setPage('fame')}
                className="bg-surface-elevated hover:bg-surface border-2 border-border hover:border-yellow-500 rounded-xl p-4 transition-all duration-300 group text-left"
              >
                <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform mb-3">
                  <Crown className="w-5 h-5 text-yellow-500" />
                </div>
                <p className="font-bold">상품 안내</p>
                <p className="text-xs text-muted-foreground">명예의 전당</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mission Page Update with Timer
  if (page === 'mission') {
    if (quizComplete) {
      // ... existing complete view with updated text
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center neon-glow animate-pulse-glow">
                <Trophy className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-4xl font-bold neon-text">미션 완료!</h2>
            <div className="space-y-2">
              <p className="text-xl text-muted-foreground">
                획득 점수:{' '}
                <span className="text-primary font-bold text-2xl">
                  {userAnswers.filter(
                    (ans, idx) => ans === mockQuiz.questions[idx].correct
                  ).length *
                    100 +
                    Math.max(0, 300 - timer)}
                </span>{' '}
                점
              </p>
              <p className="text-sm text-muted-foreground">
                소요 시간:{' '}
                <span className="text-white">
                  {Math.floor(timer / 60)}분 {timer % 60}초
                </span>
              </p>
            </div>
            <button
              onClick={() => setPage('dashboard')}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold text-lg py-4 px-6 rounded-xl hover:scale-[1.02] transition-all duration-300 neon-glow"
            >
              대시보드로 이동
            </button>
          </div>
        </div>
      );
    }

    const question = mockQuiz.questions[currentQuestion];

    return (
      <div className="min-h-screen bg-background">
        <div className="bg-surface-elevated border-b border-border px-6 py-4 sticky top-0 z-50">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="font-bold">
                문제 {currentQuestion + 1}/{mockQuiz.questions.length}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-background/50 px-3 py-1 rounded-full border border-border">
              <Clock className="w-4 h-4 text-accent" />
              <span className="font-mono font-bold text-accent">
                {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 max-w-md mx-auto">
          <div className="flex gap-1 h-2 overflow-hidden rounded-full bg-surface-elevated">
            {/* Progress Bar Logic */}
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{
                width: `${
                  ((currentQuestion + 1) / mockQuiz.questions.length) * 100
                }%`,
              }}
            />
          </div>
        </div>

        <div className="px-6 py-4 max-w-md mx-auto space-y-6">
          <div className="bg-surface-elevated border-2 border-primary/30 rounded-2xl p-6 min-h-[120px] flex items-center justify-center text-center">
            <p className="text-xl font-bold text-balance leading-relaxed">
              {question.question}
            </p>
          </div>

          <div className="space-y-3">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswerSelect(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                  userAnswers[currentQuestion] === idx
                    ? 'bg-primary/20 border-primary text-foreground font-semibold'
                    : 'bg-surface-elevated border-border hover:border-primary/50 text-foreground'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                      userAnswers[currentQuestion] === idx
                        ? 'border-primary bg-primary'
                        : 'border-border'
                    }`}
                  >
                    {userAnswers[currentQuestion] === idx && (
                      <div className="w-3 h-3 rounded-full bg-white" />
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleNextQuestion}
            disabled={userAnswers[currentQuestion] === undefined}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold text-lg py-4 px-6 rounded-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 neon-glow flex items-center justify-center gap-2"
          >
            {currentQuestion < mockQuiz.questions.length - 1
              ? '다음 문제'
              : '제출하기'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (page === 'leaderboard') {
    const sortedUsers = getSortedLeaderboard();
    const classRanking = getClassLeaderboard();

    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="bg-surface-elevated border-b border-border px-6 py-4 sticky top-0 z-50">
          <div className="flex items-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => setPage('dashboard')}
              className="text-muted-foreground hover:text-foreground"
            >
              ← Back
            </button>
            <h2 className="text-xl font-bold neon-text">실시간 순위</h2>
          </div>
        </div>

        <div className="flex-1 px-6 py-8 max-w-md mx-auto w-full space-y-8">
          {/* Class Ranking Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <School className="w-5 h-5 text-secondary" />
              <h3 className="text-lg font-bold text-secondary">학급 대항전</h3>
            </div>
            <div className="space-y-3">
              {classRanking.map((cls, idx) => (
                <div
                  key={idx}
                  className="bg-surface-elevated border border-border p-4 rounded-xl flex flex-col gap-2 relative overflow-hidden"
                >
                  {idx === 0 && (
                    <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                      CURRENT 1ST
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          idx === 0
                            ? 'bg-yellow-500 text-black'
                            : idx === 1
                            ? 'bg-gray-300 text-black'
                            : idx === 2
                            ? 'bg-amber-600 text-black'
                            : 'bg-surface border border-border text-muted-foreground'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className="font-bold text-lg">{cls.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-primary font-bold">
                        {cls.score.toLocaleString()}
                      </span>
                      <span className="text-xs text-muted-foreground ml-1">
                        점
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pl-11">
                    <span>참여 {cls.count}명</span>
                    <span className="text-accent flex items-center gap-1">
                      <Crown className="w-3 h-3" /> MVP: {cls.topScorerName}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Ranking Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-bold text-primary">개인 랭킹</h3>
            </div>
            {/* ... existing individual ranking list ... */}
            <div className="space-y-3">
              {sortedUsers.slice(0, 10).map((user, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-4 rounded-xl border ${
                    user.phone === currentUser?.phone
                      ? 'bg-primary/10 border-primary/50'
                      : 'bg-surface-elevated border-border'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        idx === 0
                          ? 'bg-yellow-500 text-black'
                          : idx === 1
                          ? 'bg-gray-300 text-black'
                          : idx === 2
                          ? 'bg-amber-600 text-black'
                          : 'bg-surface border border-border text-muted-foreground'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-bold">
                        {maskPhone(user.phone)}{' '}
                        {user.phone === currentUser?.phone && '(나)'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.school} {user.grade}-{user.classNum} •{' '}
                        {user.name.slice(0, 1)}**
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {user.score.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.time}초
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'rules') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="bg-surface-elevated border-b border-border px-6 py-4 sticky top-0 z-50">
          <div className="flex items-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => setPage('dashboard')}
              className="text-muted-foreground hover:text-foreground"
            >
              ← Back
            </button>
            <h2 className="text-xl font-bold text-accent flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> 규칙 설명 & 일정
            </h2>
          </div>
        </div>

        <div className="flex-1 px-6 py-8 max-w-md mx-auto w-full space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-foreground border-l-4 border-accent pl-3">
              리그 일정
            </h3>
            <div className="bg-surface-elevated border border-border rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">구분</th>
                    <th className="px-4 py-3 font-medium">일시</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="px-4 py-3 font-medium text-accent">
                      1st League
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      12.08(월) - 12.10(수)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-accent">
                      2nd League
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      12.11(목) - 12.14(일)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-accent">
                      3rd League
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      12.15(월) - 12.17(수)
                    </td>
                  </tr>
                  <tr className="bg-accent/5">
                    <td className="px-4 py-3 font-bold text-primary">FINAL</td>
                    <td className="px-4 py-3 font-bold text-primary">
                      12.18(목) 18:00 - 21:00
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-foreground border-l-4 border-accent pl-3">
              경기 규칙
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground list-disc pl-5">
              <li>모든 퀴즈는 제한 시간 내에 풀어야 합니다.</li>
              <li>
                점수는{' '}
                <span className="text-white font-bold">
                  정답 점수 + 시간 보너스
                </span>
                로 계산됩니다.
              </li>
              <li>
                학급 랭킹은 반 친구들의{' '}
                <span className="text-white font-bold">점수 합계</span>로
                결정됩니다.
              </li>
              <li className="text-accent font-bold">
                학급 MVP가 학급을 대표하여 상품을 수령합니다.
              </li>
              <li>부정한 방법으로 참여 시 자격이 박탈됩니다.</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'fame') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="bg-surface-elevated border-b border-border px-6 py-4 sticky top-0 z-50">
          <div className="flex items-center gap-4 max-w-md mx-auto">
            <button
              onClick={() => setPage('dashboard')}
              className="text-muted-foreground hover:text-foreground"
            >
              ← Back
            </button>
            <h2 className="text-xl font-bold text-yellow-500 flex items-center gap-2">
              <Crown className="w-5 h-5" /> 상품 안내
            </h2>
          </div>
        </div>

        <div className="flex-1 px-6 py-8 max-w-md mx-auto w-full space-y-8">
          {/* Final Championship Section */}
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-black text-yellow-400 mb-2 flex items-center justify-center gap-2">
                <Crown className="w-8 h-8" /> FINAL CHAMPIONSHIP
              </h3>
              <p className="text-sm text-muted-foreground">
                최종 우승자에게 주어지는 압도적 장학금
              </p>
            </div>

            {/* 1st Place Card */}
            <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-900/20 border border-yellow-500/50 rounded-2xl p-6 relative overflow-hidden neon-glow transform hover:scale-[1.02] transition-transform">
              <div className="absolute top-0 right-0 bg-yellow-500 text-black text-xs font-bold px-4 py-1 rounded-bl-xl">
                1st PLACE
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-2">
                  <Trophy className="w-8 h-8 text-yellow-500" />
                </div>
                <h4 className="text-yellow-400 font-bold text-lg">최종 우승</h4>
                <p className="text-4xl font-black text-white drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
                  100만원
                </p>
                <p className="text-sm text-yellow-200/80 font-medium">
                  장학금 수여 🥇
                </p>
              </div>
            </div>

            {/* 2nd & 3rd Place Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* 2nd Place */}
              <div className="bg-surface-elevated border border-slate-400/30 rounded-xl p-4 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-slate-400 text-black text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                  2nd
                </div>
                <div className="flex flex-col items-center space-y-1">
                  <div className="w-10 h-10 rounded-full bg-slate-400/10 flex items-center justify-center mb-1">
                    <Award className="w-5 h-5 text-slate-400" />
                  </div>
                  <h5 className="text-slate-300 font-bold">2등</h5>
                  <p className="text-xl font-black text-white">30만원</p>
                </div>
              </div>

              {/* 3rd Place */}
              <div className="bg-surface-elevated border border-orange-700/30 rounded-xl p-4 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-orange-700 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                  3rd
                </div>
                <div className="flex flex-col items-center space-y-1">
                  <div className="w-10 h-10 rounded-full bg-orange-700/10 flex items-center justify-center mb-1">
                    <Award className="w-5 h-5 text-orange-600" />
                  </div>
                  <h5 className="text-orange-300 font-bold">3등</h5>
                  <p className="text-xl font-black text-white">10만원</p>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly League Section */}
          <div className="bg-surface-elevated/50 rounded-2xl p-6 border border-border">
            <h3 className="text-lg font-bold text-secondary mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" /> WEEKLY LEAGUE
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                  <Utensils className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <h4 className="text-white font-bold">학급 1등 (MVP)</h4>
                  <p className="text-sm text-muted-foreground">
                    맘스터치 버거 세트 🍔
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="text-white font-bold">우승 학급 전체</h4>
                  <p className="text-sm text-muted-foreground">
                    학급 전체 피자 파티! 🍕
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
