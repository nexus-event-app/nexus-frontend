import { http } from '@/shared/api/http'

export const gameService = {
  grade: (levelId, language, answers) =>
    http.post('/game/results', { levelId, language, answers }).then((response) => response.data),
}
