-- Seed data for local development. Replace USER_ID_HERE with the user_id of
-- your magic-link sign-in (find it in Supabase Studio → Authentication → Users)
-- before running: psql ... -f supabase/seed.sql

-- Example 1 — Strong Craft & Execution evidence
insert into public.evidence (
  user_id, artifact_type, description, dimensions, level, strength,
  justification, promotion_signal, promotion_reason
) values (
  'USER_ID_HERE',
  'doc',
  'PR description: refactored auth module spanning 3 services, added integration tests and a Grafana dashboard for post-deploy monitoring.',
  '["Craft & Execution"]'::jsonb,
  'L2',
  'Strong',
  'Demonstrates multi-component delivery (3 services) with mentorship for the OAuth integration. Expanded integration test coverage and validated work post-deploy via dashboards — directly matching L2 craft behaviors.',
  'Yes',
  'Cross-component delivery + post-deploy validation are explicit L2 markers.'
);

-- Example 2 — Moderate Ownership evidence
insert into public.evidence (
  user_id, artifact_type, description, dimensions, level, strength,
  justification, promotion_signal, promotion_reason
) values (
  'USER_ID_HERE',
  'description',
  'Drove the post-mortem for last month''s auth outage: wrote the timeline, identified the missing health check, and shipped the fix.',
  '["Ownership", "Craft & Execution"]'::jsonb,
  'L2',
  'Moderate',
  'Shows independent issue identification and end-to-end ownership of the remediation. Lacks detail on whether the engineer engaged appropriate help vs. did it solo, which is a key L2 nuance.',
  'Partial',
  'Strong proactive ownership signal; would be Strong with detail on cross-team collaboration.'
);

-- Example 3 — Weak Strategic Alignment evidence
insert into public.evidence (
  user_id, artifact_type, description, dimensions, level, strength,
  justification, promotion_signal, promotion_reason
) values (
  'USER_ID_HERE',
  'description',
  'Asked PM why we were prioritizing the analytics revamp over the billing fix, and adjusted my sprint accordingly.',
  '["Strategic Alignment"]'::jsonb,
  'L1',
  'Weak',
  'Demonstrates seeking purpose behind work and adapting to priority changes — both L1 baseline behaviors. Does not show independent prioritization or focus on highest-business-value work, which are the L2 markers.',
  'No',
  'Behavior aligns with L1 baseline rather than L2 target.'
);
