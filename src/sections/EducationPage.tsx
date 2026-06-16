import { useState } from 'react';
import { 
  Play, 
  FileText,
  Award,
  Clock,
  Eye,
  ChevronLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VideoTutorial } from '@/types';

interface EducationPageProps {
  t: (key: string) => string;
}

// Mock video tutorials
const mockVideos: VideoTutorial[] = [
  {
    id: '1',
    title: 'كيف تفحص زيت المحرك',
    description: 'تعلم كيفية فحص مستوى زيت المحرك بشكل صحيح',
    thumbnail: '',
    duration: '5:30',
    category: 'صيانة'
  },
  {
    id: '2',
    title: 'تغيير إطار السيارة',
    description: 'خطوات تغيير الإطار في حالات الطوارئ',
    thumbnail: '',
    duration: '8:45',
    category: 'طوارئ'
  },
  {
    id: '3',
    title: 'فحص ضغط الإطارات',
    description: 'أهمية ضغط الإطارات وكيفية فحصه',
    thumbnail: '',
    duration: '4:20',
    category: 'صيانة'
  },
  {
    id: '4',
    title: 'فهم لغة السيارة',
    description: 'شرح رموز وأضواء لوحة القيادة',
    thumbnail: '',
    duration: '12:15',
    category: 'تعليمي'
  },
  {
    id: '5',
    title: 'قيادة آمنة في المطر',
    description: 'نصائح للقيادة الآمنة في الأحوال الجوية السيئة',
    thumbnail: '',
    duration: '6:50',
    category: 'سلامة'
  },
  {
    id: '6',
    title: 'تنظيف بطارية السيارة',
    description: 'كيفية تنظيف وصيانة بطارية السيارة',
    thumbnail: '',
    duration: '7:10',
    category: 'صيانة'
  },
];

const categories = ['الكل', 'صيانة', 'طوارئ', 'تعليمي', 'سلامة'];

// Mock traffic laws
const trafficLaws = [
  { id: '1', title: 'السرعة القصوى على الطرق السريعة', content: '120 كم/ساعة' },
  { id: '2', title: 'السرعة القصوى داخل المدن', content: '50 كم/ساعة' },
  { id: '3', title: 'استخدام حزام الأمان', content: 'إلزامي لجميع الركاب' },
  { id: '4', title: 'استخدام الجوال أثناء القيادة', content: 'ممنوع - غرامة 500 جنيه' },
];

// Mock driving test questions
const mockQuestions = [
  {
    id: '1',
    question: 'ما هو الإجراء الصحيح عند رؤية ضوء أحمر؟',
    options: ['التوقف فوراً', 'الاستمرار بحذر', 'التوقف إذا كان هناك سيارات'],
    correct: 0
  },
  {
    id: '2',
    question: 'ما هي المسافة الآمنة بينك وبين السيارة الأمامية؟',
    options: ['2 ثانية', '4 ثوانٍ', '1 ثانية'],
    correct: 0
  },
];

export function EducationPage({ t }: EducationPageProps) {
  const [activeTab, setActiveTab] = useState<'videos' | 'laws' | 'test'>('videos');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedVideo, setSelectedVideo] = useState<VideoTutorial | null>(null);
  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [testScore, setTestScore] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);

  const filteredVideos = selectedCategory === 'الكل' 
    ? mockVideos 
    : mockVideos.filter(v => v.category === selectedCategory);

  const handleAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    if (answerIndex === mockQuestions[currentQuestion].correct) {
      setTestScore(prev => prev + 1);
    }
    
    setTimeout(() => {
      if (currentQuestion < mockQuestions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        setTestCompleted(true);
      }
    }, 1000);
  };

  const resetTest = () => {
    setTestStarted(false);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setTestScore(0);
    setTestCompleted(false);
  };

  if (selectedVideo) {
    return (
      <div className="pb-24 animate-fade-in">
        {/* Back Button */}
        <div className="px-4 pt-4">
          <button
            onClick={() => setSelectedVideo(null)}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
            <span>رجوع</span>
          </button>
        </div>

        {/* Video Player Placeholder */}
        <div className="px-4 py-4">
          <div className="aspect-video rounded-2xl bg-black flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#1a2744] to-black" />
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 rounded-full bg-[#d4a017]/20 flex items-center justify-center mx-auto mb-4">
                <Play size={40} className="text-[#d4a017] mr-1" />
              </div>
              <p className="text-white/60 text-sm">اضغط للتشغيل</p>
            </div>
          </div>
        </div>

        {/* Video Info */}
        <div className="px-4">
          <h2 className="text-xl font-bold text-white mb-2">{selectedVideo.title}</h2>
          <p className="text-white/60 text-sm mb-4">{selectedVideo.description}</p>
          <div className="flex items-center gap-4 text-sm text-white/40">
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {selectedVideo.duration}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={14} />
              1.2K مشاهدة
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/60 text-xs">
              {selectedVideo.category}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-4 pb-6">
        <h2 className="text-2xl font-bold text-white">{t('learnAndDrive')}</h2>
        <p className="text-white/60 text-sm mt-1">فيديوهات تعليمية ونصائح للقيادة الآمنة</p>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
          <button
            onClick={() => setActiveTab('videos')}
            className={cn(
              'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === 'videos'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            {t('videos')}
          </button>
          <button
            onClick={() => setActiveTab('laws')}
            className={cn(
              'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === 'laws'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            {t('trafficLaws')}
          </button>
          <button
            onClick={() => setActiveTab('test')}
            className={cn(
              'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all',
              activeTab === 'test'
                ? 'bg-[#d4a017] text-[#1a2744]'
                : 'text-white/60 hover:text-white'
            )}
          >
            {t('drivingTest')}
          </button>
        </div>
      </div>

      {/* Videos Tab */}
      {activeTab === 'videos' && (
        <div className="animate-slide-up">
          {/* Categories */}
          <div className="px-4 mb-4">
            <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                    selectedCategory === cat
                      ? 'bg-[#d4a017] text-[#1a2744]'
                      : 'bg-white/5 text-white/70 hover:bg-white/10'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Videos Grid */}
          <div className="px-4">
            <div className="grid grid-cols-2 gap-3">
              {filteredVideos.map((video, index) => (
                <button
                  key={video.id}
                  onClick={() => setSelectedVideo(video)}
                  className="feature-card p-3 text-right touch-feedback animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="aspect-video rounded-xl bg-white/5 mb-3 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1a2744] to-black" />
                    <Play size={24} className="text-[#d4a017] relative z-10" />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-xs">
                      {video.duration}
                    </span>
                  </div>
                  <h4 className="text-white font-medium text-sm mb-1 line-clamp-2">{video.title}</h4>
                  <p className="text-white/50 text-xs line-clamp-1">{video.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Traffic Laws Tab */}
      {activeTab === 'laws' && (
        <div className="px-4 animate-slide-up">
          <div className="space-y-3">
            {trafficLaws.map((law, index) => (
              <div
                key={law.id}
                className="feature-card p-4 animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#d4a017]/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-[#d4a017]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">{law.title}</h4>
                    <p className="text-[#d4a017] text-sm">{law.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Driving Test Tab */}
      {activeTab === 'test' && (
        <div className="px-4 animate-slide-up">
          {!testStarted ? (
            <div className="feature-card p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-[#d4a017]/20 flex items-center justify-center mx-auto mb-4">
                <Award size={40} className="text-[#d4a017]" />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">اختبار القيادة</h3>
              <p className="text-white/60 text-sm mb-6">
                اختبر معلوماتك في قوانين المرور وسلامة القيادة
              </p>
              <button
                onClick={() => setTestStarted(true)}
                className="btn-primary w-full"
              >
                بدء الاختبار
              </button>
            </div>
          ) : testCompleted ? (
            <div className="feature-card p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <Award size={40} className="text-emerald-400" />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">اكتمل الاختبار!</h3>
              <p className="text-3xl font-bold text-[#d4a017] mb-2">
                {testScore} / {mockQuestions.length}
              </p>
              <p className="text-white/60 text-sm mb-6">
                {testScore === mockQuestions.length 
                  ? 'ممتاز! لديك معرفة جيدة بقوانين المرور' 
                  : 'يمكنك تحسين معرفتك بقوانين المرور'}
              </p>
              <button
                onClick={resetTest}
                className="btn-primary w-full"
              >
                إعادة الاختبار
              </button>
            </div>
          ) : (
            <div className="feature-card p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-white/60 text-sm">
                  سؤال {currentQuestion + 1} من {mockQuestions.length}
                </span>
                <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#d4a017] rounded-full transition-all"
                    style={{ width: `${((currentQuestion + 1) / mockQuestions.length) * 100}%` }}
                  />
                </div>
              </div>

              <h3 className="text-white font-bold text-lg mb-6">
                {mockQuestions[currentQuestion].question}
              </h3>

              <div className="space-y-3">
                {mockQuestions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => selectedAnswer === null && handleAnswer(index)}
                    disabled={selectedAnswer !== null}
                    className={cn(
                      'w-full p-4 rounded-xl text-right transition-all',
                      selectedAnswer === null
                        ? 'bg-white/5 hover:bg-white/10 text-white'
                        : selectedAnswer === index
                          ? index === mockQuestions[currentQuestion].correct
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : index === mockQuestions[currentQuestion].correct
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-white/5 text-white/40'
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default EducationPage;
