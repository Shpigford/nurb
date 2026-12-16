WITH recorded AS (
  SELECT CASE WHEN substr(g.sequence,1,1)='[' THEN 'original'
              WHEN g.edition=1 THEN 'first' ELSE 'later' END cohort,
         v.game,v.job,v.a,v.b,v.choice,count(*) OVER (PARTITION BY v.game) AS answered
  FROM votes v JOIN games g ON g.id=v.game WHERE g.edition>0
)
SELECT cohort,answered=12 AS complete,job,a,b,count(*) AS exposures,
       sum(choice='A') AS left_wins,sum(choice='B') AS right_wins,
       sum(choice='neither') AS neither,sum(choice='skip') AS skipped
FROM recorded GROUP BY cohort,complete,job,a,b
