CREATE INDEX IF NOT EXISTS progress_user_completed_idx ON public.progress(user_id, completed_at) WHERE completed;
CREATE INDEX IF NOT EXISTS mock_user_completed_idx ON public.mock_interviews(user_id, completed_at DESC) WHERE status = 'completed';
CREATE INDEX IF NOT EXISTS profiles_xp_rank_idx ON public.profiles(xp DESC, id);
