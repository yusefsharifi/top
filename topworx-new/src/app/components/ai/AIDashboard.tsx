import React from 'react';

const AIDashboard: React.FC = () => {
  return (
    <div className="ai-dashboard">
      <h2>داشبورد هوش مصنوعی</h2>
      <p>نمایش آمار و وضعیت سیستم‌های هوش مصنوعی</p>
      
      {/* آمار کلی */}
      <div className="stats-grid">
        <div className="stat-item">
          <h3>دقت تشخیص</h3>
          <p className="number">94.5%</p>
          <span className="trend positive">+2.1% نسبت به هفته گذشته</span>
        </div>
        <div className="stat-item">
          <h3>پیش‌بینی‌های انجام شده</h3>
          <p className="number">1,847</p>
          <span className="trend positive">+15% نسبت به ماه گذشته</span>
        </div>
        <div className="stat-item">
          <h3>هشدارهای هوشمند</h3>
          <p className="number">23</p>
          <span className="trend neutral">بدون تغییر</span>
        </div>
        <div className="stat-item">
          <h3>بهینه‌سازی‌های پیشنهادی</h3>
          <p className="number">156</p>
          <span className="trend positive">+8 پیشنهاد جدید</span>
        </div>
      </div>
      
      {/* سیستم‌های فعال */}
      <div className="active-systems">
        <h3>سیستم‌های هوش مصنوعی فعال</h3>
        <div className="system-list">
          <div className="system-item">
            <h4>تشخیص تقلب</h4>
            <p>نظارت بر تراکنش‌های مالی و تشخیص فعالیت‌های مشکوک</p>
            <span className="status active">فعال</span>
            <span className="accuracy">دقت: 96.2%</span>
          </div>
          <div className="system-item">
            <h4>پیش‌بینی تقاضا</h4>
            <p>پیش‌بینی تقاضای محصولات بر اساس داده‌های تاریخی</p>
            <span className="status active">فعال</span>
            <span className="accuracy">دقت: 89.7%</span>
          </div>
          <div className="system-item">
            <h4>تشخیص خطا</h4>
            <p>تشخیص خودکار خطاهای ورود داده و پیشنهاد اصلاح</p>
            <span className="status active">فعال</span>
            <span className="accuracy">دقت: 92.1%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIDashboard; 