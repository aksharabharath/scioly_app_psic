/** Division B lesson id eligible for signed-out tap-only test drive. */
export const TEST_DRIVE_LESSON_ID = 'botany-b';

export function isTestDriveLesson(lessonOrId) {
  const id = typeof lessonOrId === 'string' ? lessonOrId : lessonOrId?.id;
  return id === TEST_DRIVE_LESSON_ID;
}