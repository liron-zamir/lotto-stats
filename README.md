# lotto-stats

<div dir="rtl">

דף שנותן טור לוטו בלחיצה, לפי שכיחות המספרים בהגרלות הלוטו הישראלי מאז 5.3.2011 (הפורמט הנוכחי: 6 מתוך 37 ומספר חזק 1 עד 7).

**הדף:** https://liron-zamir.github.io/lotto-stats/

## נתונים

- ההיסטוריה עד הגרלה 3997 מקורה בקובץ ה־CSV של מפעל הפיס, דרך העותק ב־[israel-lotto-analytics](https://github.com/oshrivexler/israel-lotto-analytics).
- מפעל הפיס חוסם את השרתים של GitHub. לכן `scripts/update.py` קורא בכל יום ראשון ב־08:00 (שעון ישראל) את [LottoPro](https://lottopro.co.il/lotto/archive) ואת [לוטו ישיר](https://www.lottoyashir.co.il/lotto/results), ומוסיף הגרלה רק אם שניהם מציגים אותם מספרים.
- אם מקור משתנה, אם יש סתירה או אם אין הגרלה חדשה יותר מ־10 ימים, הריצה ב־Actions נכשלת.

הגרלת הלוטו אקראית, והניתוח אינו משפר את סיכויי הזכייה. הפרויקט אינו קשור למפעל הפיס.

</div>
