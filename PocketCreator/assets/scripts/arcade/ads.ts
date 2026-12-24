import type { AdResult, Action, AdPlatform, VideoAd, RewardAd } from './types'
// One listener per game instance. A missing ID leaves the reward button hidden.
function adService(wx: AdPlatform, id: string): RewardAd | null {
  if (!id || typeof wx.createRewardedVideoAd !== 'function') return null
  let ad: VideoAd,
    pending: ((value: AdResult) => void) | null = null
  function settle(result: AdResult) {
    const done = pending
    pending = null
    if (done) done(result)
  }
  try {
    ad = wx.createRewardedVideoAd({ adUnitId: id })
    ad.onClose((res) => settle(res && res.isEnded === true ? 'earned' : 'skipped'))
    ad.onError(() => settle('error'))
  } catch (e) {
    return null
  }
  return function request(shown?: Action) {
    if (pending) return Promise.resolve<AdResult>('error')
    return new Promise<AdResult>((resolve) => {
      pending = resolve
      Promise.resolve()
        .then(() => ad.show())
        .catch(() => {
          if (pending !== resolve) return
          return ad.load().then(() => (pending === resolve ? ad.show() : null))
        })
        .then(() => {
          if (pending === resolve && shown) shown()
        })
        .catch(() => {
          if (pending === resolve) settle('error')
        })
    })
  }
}
export default adService
