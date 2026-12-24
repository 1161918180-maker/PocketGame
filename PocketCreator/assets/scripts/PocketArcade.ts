import {
  _decorator,
  CCString,
  Component,
  Game,
  game,
  ImageAsset,
  Node,
  resources,
  Sprite,
  SpriteFrame,
  Texture2D,
  UITransform,
  view,
  sys,
  EventTouch,
  Vec3,
  isValid,
  error,
  warn,
} from 'cc'
import island from './arcade/island'
import adService from './arcade/ads'
import type { Action, AdPlatform, RewardAd, Slots } from './arcade/types'

const { ccclass, property } = _decorator
interface MiniGame extends AdPlatform {
  createCanvas(): HTMLCanvasElement
  getMenuButtonBoundingClientRect(): { bottom: number }
  getSystemInfoSync(): { windowWidth: number }
  vibrateShort?(options: { type: string; fail: Action }): void
  getStorageSync(key: string): unknown
  setStorageSync(key: string, value: unknown): void
}
declare const wx: MiniGame | undefined

function loadImage(name: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    resources.load(name, ImageAsset, (err, asset) => {
      if (err) {
        reject(err)
        return
      }
      const image = asset.data as HTMLImageElement
      if (!image?.width) {
        reject(new Error('无法读取图片 ' + name))
        return
      }
      resolve(image)
    })
  })
}

/** 主场景只负责资源、触控和刷新。关卡及存档逻辑由 arcade 模块提供。 */
@ccclass('PocketArcade')
export class PocketArcade extends Component {
  @property({
    displayName: '画面倍率',
    tooltip: '2 对应 720 像素宽，低配机可设为 1',
    min: 1,
    max: 3,
    step: 1,
  })
  pixelScale = 2
  @property({ displayName: '微信通用激励视频 ID', tooltip: '留空时微信端不展示未配置的广告' })
  rewardedVideoId = ''
  @property({
    type: [CCString],
    displayName: '分广告位 ID',
    tooltip: '依次为三种续玩、补体力、通关金币。空项使用通用 ID',
  })
  placements: string[] = []
  private app?: ReturnType<typeof island>
  private tick?: Action
  private texture?: Texture2D
  private frameAsset?: SpriteFrame
  private surface?: UITransform
  private logicalHeight = 640
  private activeTouch: number | null = null

  protected start() {
    this.boot().catch((e) => error('像素口袋掌机启动失败', e))
  }
  private async boot() {
    const mini = typeof wx === 'undefined' ? undefined : wx
    const layer = () => (mini ? mini.createCanvas() : document.createElement('canvas'))
    const [homeArt, gateArt] = await Promise.all([loadImage('home'), loadImage('gates')])
    if (!isValid(this, true)) return
    const size = view.getVisibleSize()
    const height = (this.logicalHeight = Math.round(
      360 * Math.min(2.44, Math.max(16 / 9, size.height / size.width)),
    ))
    const scale = Math.max(1, Math.min(3, Math.round(this.pixelScale)))
    const canvas = layer()
    canvas.width = 360 * scale
    canvas.height = height * scale
    const texture = (this.texture = new Texture2D())
    texture.reset({ width: canvas.width, height: canvas.height })
    texture.setFilters(Texture2D.Filter.NEAREST, Texture2D.Filter.NEAREST)
    const frame = (this.frameAsset = new SpriteFrame())
    frame.texture = texture
    frame.packable = false
    const surface = new Node('GameSurface')
    surface.layer = this.node.layer
    this.node.insertChild(surface, 0)
    this.surface = surface.addComponent(UITransform)
    const sprite = surface.addComponent(Sprite)
    sprite.sizeMode = Sprite.SizeMode.CUSTOM
    sprite.spriteFrame = frame
    this.layout()
    view.on('canvas-resize', this.layout, this)
    surface.on(Node.EventType.TOUCH_START, this.down, this)
    surface.on(Node.EventType.TOUCH_MOVE, this.move, this)
    surface.on(Node.EventType.TOUCH_END, this.up, this)
    surface.on(Node.EventType.TOUCH_CANCEL, this.up, this)
    game.on(Game.EVENT_HIDE, this.pause, this)
    const slots: Slots = {}
    let safe = 0
    if (mini) {
      const cache = new Map<string, RewardAd | null>()
      for (let i = 0; i < 5; i++) {
        const id = (this.placements[i] || this.rewardedVideoId).trim()
        if (!id) continue
        if (!cache.has(id)) cache.set(id, adService(mini, id))
        slots['RV0' + (i + 1)] = cache.get(id)
      }
      try {
        safe = Math.ceil(
          ((mini.getMenuButtonBoundingClientRect().bottom + 4) * 360) / mini.getSystemInfoSync().windowWidth,
        )
      } catch {
        safe = 48
      }
    }
    this.app = island({
      homeArt,
      gateArt,
      canvas,
      layer,
      width: 360,
      height,
      safe,
      slots,
      demo: !mini,
      frame: (f) => {
        this.tick = f
      },
      present: () => texture.uploadData(canvas),
      read(key) {
        try {
          if (mini) return mini.getStorageSync(key)
          const data = sys.localStorage.getItem(key)
          return data ? JSON.parse(data) : undefined
        } catch {
          return undefined
        }
      },
      write(key, data) {
        try {
          if (mini) mini.setStorageSync(key, data)
          else sys.localStorage.setItem(key, JSON.stringify(data))
        } catch {
          warn('本地存档写入失败', key)
        }
      },
      buzz() {
        mini?.vibrateShort?.({ type: 'light', fail() {} })
      },
    })
  }
  private layout() {
    if (!this.surface) return
    const { width, height } = view.getVisibleSize()
    const factor = Math.min(width / 360, height / this.logicalHeight)
    this.surface.setContentSize(360 * factor, this.logicalHeight * factor)
  }
  private send(event: EventTouch, move: boolean) {
    if (!this.surface || !this.app) return
    const p = event.getUILocation()
    const local = this.surface.convertToNodeSpaceAR(new Vec3(p.x, p.y, 0))
    this.app.touch(
      (local.x / this.surface.width + 0.5) * 360,
      (0.5 - local.y / this.surface.height) * this.logicalHeight,
      move,
    )
  }
  private down(event: EventTouch) {
    if (this.activeTouch !== null) return
    this.activeTouch = event.getID()
    this.send(event, false)
  }
  private move(event: EventTouch) {
    if (event.getID() === this.activeTouch) this.send(event, true)
  }
  private up(event: EventTouch) {
    if (event.getID() === this.activeTouch) {
      this.activeTouch = null
      this.app?.release()
    }
  }
  private pause() {
    this.activeTouch = null
    this.app?.release()
    this.app?.pause()
  }
  protected update() {
    const tick = this.tick
    this.tick = undefined
    tick?.()
  }
  protected onDestroy() {
    view.off('canvas-resize', this.layout, this)
    game.off(Game.EVENT_HIDE, this.pause, this)
    this.surface?.node.targetOff(this)
    this.tick = undefined
    this.app = undefined
    this.frameAsset?.destroy()
    this.texture?.destroy()
  }
}
