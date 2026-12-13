/* 桌数据的内联版
   浏览器在 file:// 下会拦掉对 data/tahuo.json 的 fetch（双击打开时就没数据），
   所以把同一份内容另存成这段脚本，页面直接引它。改数据两处一起改。 */
window.TAHUO_ZHUO = {
  "banben": "2026-12-13",
  "shuoming": "搭伙桌样例。距离按小区中心算，不按门牌号；时间都是今晚 19:30。",
  "xiaoqu": [
    "望江小区",
    "文化路家属院",
    "老城东门"
  ],
  "zhuo": [
    {
      "id": "t1",
      "host": {
        "name": "陈默",
        "avatar": "img/chef-table-small.webp",
        "credit": 4.8,
        "joined": "2024-09"
      },
      "distanceM": 320,
      "place": "望江小区 3 幢 2 单元 601",
      "startAt": "19:30",
      "seats": {
        "now": 3,
        "max": 4
      },
      "taste": [
        "微辣",
        "家常菜"
      ],
      "avoid": [
        "香菜",
        "动物内脏"
      ],
      "needs": [
        {
          "slot": "veg",
          "label": "青菜两把",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "veg",
          "label": "西红柿三个",
          "taken": {
            "name": "李知",
            "at": "15:20"
          },
          "urgent": false
        },
        {
          "slot": "veg",
          "label": "葱姜蒜各一把",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "meat",
          "label": "排骨两斤",
          "taken": {
            "name": "王野",
            "at": "14:05"
          },
          "urgent": false
        },
        {
          "slot": "meat",
          "label": "鸡翅一斤",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "pot",
          "label": "炒锅一口（32 公分以上）",
          "taken": null,
          "urgent": true
        },
        {
          "slot": "pot",
          "label": "电饭煲一个",
          "taken": {
            "name": "陈默",
            "at": "12:40"
          },
          "urgent": false
        },
        {
          "slot": "other",
          "label": "洗碗擦桌",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "other",
          "label": "饮料两瓶",
          "taken": {
            "name": "陈默",
            "at": "16:10"
          },
          "urgent": false
        }
      ],
      "members": [
        {
          "name": "陈默",
          "brings": [
            "米饭一锅",
            "饮料两瓶"
          ]
        },
        {
          "name": "李知",
          "brings": [
            "西红柿三个"
          ]
        },
        {
          "name": "王野",
          "brings": [
            "排骨两斤"
          ]
        }
      ],
      "note": "我家锅太小，炒两盘就满了。谁方便带口大点的炒锅，这顿就齐了。19:30 开饭，来早了帮着择菜。"
    },
    {
      "id": "t2",
      "host": {
        "name": "周晚",
        "avatar": "img/dinner-small.webp",
        "credit": 4.6,
        "joined": "2025-03"
      },
      "distanceM": 860,
      "place": "文化路家属院 7 号楼 302",
      "startAt": "19:30",
      "seats": {
        "now": 2,
        "max": 3
      },
      "taste": [
        "不辣",
        "炖菜"
      ],
      "avoid": [
        "海鲜"
      ],
      "needs": [
        {
          "slot": "veg",
          "label": "青菜一把",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "veg",
          "label": "黄瓜两根",
          "taken": {
            "name": "小满",
            "at": "13:10"
          },
          "urgent": false
        },
        {
          "slot": "meat",
          "label": "牛肉一斤",
          "taken": {
            "name": "周晚",
            "at": "11:40"
          },
          "urgent": false
        },
        {
          "slot": "pot",
          "label": "汤锅一个（炖牛肉用）",
          "taken": null,
          "urgent": false
        },
        {
          "slot": "other",
          "label": "洗碗",
          "taken": null,
          "urgent": false
        }
      ],
      "members": [
        {
          "name": "周晚",
          "brings": [
            "土豆炖牛肉一锅"
          ]
        },
        {
          "name": "小满",
          "brings": [
            "黄瓜两根"
          ]
        }
      ],
      "note": "两个人吃不了多少，再来一个正好。不吃辣，海鲜也别带，小满过敏。"
    },
    {
      "id": "t3",
      "host": {
        "name": "老赵",
        "avatar": "img/four-plates-small.webp",
        "credit": 5.0,
        "joined": "2023-11"
      },
      "distanceM": 2100,
      "place": "老城东门 · 幸福里 12 幢 1803",
      "startAt": "19:30",
      "seats": {
        "now": 4,
        "max": 4
      },
      "taste": [
        "辣",
        "重口"
      ],
      "avoid": [
        "香菜"
      ],
      "needs": [
        {
          "slot": "veg",
          "label": "小米辣一把",
          "taken": {
            "name": "老赵",
            "at": "10:30"
          },
          "urgent": false
        },
        {
          "slot": "meat",
          "label": "五花肉两斤",
          "taken": {
            "name": "孙平",
            "at": "11:15"
          },
          "urgent": false
        },
        {
          "slot": "pot",
          "label": "干锅一个",
          "taken": {
            "name": "老赵",
            "at": "10:32"
          },
          "urgent": false
        },
        {
          "slot": "other",
          "label": "洗碗擦桌",
          "taken": {
            "name": "孙平",
            "at": "11:20"
          },
          "urgent": false
        }
      ],
      "members": [
        {
          "name": "老赵",
          "brings": [
            "干锅一个",
            "小米辣一把"
          ]
        },
        {
          "name": "孙平",
          "brings": [
            "五花肉两斤"
          ]
        },
        {
          "name": "何苗",
          "brings": [
            "米饭",
            "啤酒"
          ]
        },
        {
          "name": "刘一",
          "brings": [
            "凉菜两个"
          ]
        }
      ],
      "note": "这桌满了，下周三还有一桌。想吃辣的可以先记着，别白跑一趟。"
    }
  ]
};
