-- Feedback must belong to an interview owned by the same account.
DROP POLICY IF EXISTS "Users manage own feedback" ON public.feedback;
CREATE POLICY "Users manage own feedback" ON public.feedback FOR ALL TO authenticated
USING (auth.uid() = user_id AND EXISTS (
  SELECT 1 FROM public.mock_interviews m WHERE m.id = mock_interview_id AND m.user_id = auth.uid()
)) WITH CHECK (auth.uid() = user_id AND EXISTS (
  SELECT 1 FROM public.mock_interviews m WHERE m.id = mock_interview_id AND m.user_id = auth.uid()
));
