window.REPORT_DATA = {
  "week": "2026 W52",
  "range": "12.21 — 12.27",
  "updatedAt": "2026-12-27",
  "headlines": [
    {
      "title": "阿里星见面会：候选人可以直接问未来共事的人",
      "summary": "与技术管理者、未来主管以及已入职师兄师姐交流，区别于单向宣讲。",
      "tag": "招聘观察",
      "url": "https://mp.weixin.qq.com/s/6Ka2Wd1qFXKw34CYaVdn2A",
      "published_at": "2026-12-24"
    },
    {
      "title": "腾讯和北大两座联合实验室揭牌",
      "summary": "企业招聘号与校方复盘都报道了12月19日揭牌；不等于新一轮招聘。",
      "tag": "产学研",
      "url": "https://cs.pku.edu.cn/info/1263/7050.htm",
      "published_at": "2026-12-23"
    },
    {
      "title": "小红书把夜间算力的预计量和实际量分开对账",
      "summary": "申报、排期、执行各有记录；1,800万次请求只是例子中的目标和预计值。",
      "tag": "技术实践",
      "url": "https://www.aixq.cc/94535.html",
      "published_at": "2026-12-22"
    },
    {
      "title": "视频会演示动作，机器人还要真正做成",
      "summary": "VTA 的作者将视觉规划和真实执行拆开；本周是媒体解读，非论文首次发布。",
      "tag": "研究观察",
      "url": "https://arxiv.org/abs/2612.19032v2",
      "published_at": "2026-12-26"
    },
    {
      "title": "美团小美：从对话建议走向生活服务执行",
      "summary": "跨应用分项授权，资金授权可调整或撤回；发布方介绍，不是独立实测。",
      "tag": "产品动态",
      "url": "https://www.meituan.com/news/NN26122228200276X",
      "published_at": "2026-12-21"
    }
  ],
  "industry": {
    "sections": {
      "本周判断": {
        "content": [
          "这周两类校招内容值得对照：腾讯招聘报道联合实验室揭牌，让学生看到研究方向；阿里星见面会把候选人和未来共事的主管、前辈放到一起，让学生能问自己入职后做什么。前者是研究合作信息，后者是候选人接触环节；都不能据此推断新增岗位或录用。",
          "技术故事也可以从具体动作说起：小红书推荐系统先算夜间是否排得下，再用实际成功量对账；淘宝 TaoDesign 的案例则把一个促销弹窗的两种业务状态提前做成可点击方案。两者都让交付过程有可复核的证据，不等于无人验收。"
        ],
        "sources": [
          {
            "name": "腾讯招聘｜北大联合实验室揭牌",
            "url": "https://mp.weixin.qq.com/s/3y-kewPJ6rMs01NigIg50A",
            "published_at": "2026-12-23",
            "basis": "官方招聘号；正文摘要",
            "capture_id": "5c447f43dc2d99a6354cb632c5f3a4ad8223f820d1fedd0b1643b3da8149378f"
          },
          {
            "name": "北京大学计算机学院｜产学研合作沙龙",
            "url": "https://cs.pku.edu.cn/info/1263/7050.htm",
            "published_at": "2026-12-23",
            "basis": "校方复盘；活动为12月19日"
          },
          {
            "name": "阿里巴巴集团招聘｜阿里星2027届见面会",
            "url": "https://mp.weixin.qq.com/s/6Ka2Wd1qFXKw34CYaVdn2A",
            "published_at": "2026-12-24",
            "basis": "招聘号正文摘要；12月21日活动",
            "capture_id": "6591a805e31297c2f4440d2ff6385c767ca2ed36f968b3f6ae290875e942c15c"
          },
          {
            "name": "中文科技资讯｜阿里星候选人交流",
            "url": "https://www.cwx.com.cn/net/202612/125836.html",
            "published_at": "2026-12-22",
            "basis": "同期公开报道；不视为独立验证招聘结果"
          },
          {
            "name": "REDtech｜潮汐计算 Agent（原文转述）",
            "url": "https://www.aixq.cc/94535.html",
            "published_at": "2026-12-22",
            "basis": "公开全文镜像指向同一微信原文；非独立验证",
            "capture_id": "38cb3e72c4463b52ee088f97729026dabb9988a7769f494c34ced0a0d0234d2e"
          },
          {
            "name": "InfoQ｜淘宝研发体系访谈",
            "url": "https://www.infoq.cn/article/Ayev066zCxWVVyIE3NI7",
            "published_at": "2026-12-21",
            "basis": "参与者访谈；同一报道的网页版本",
            "capture_id": "dc94711cdae0860c900a65339ce4215eea9a06f287181d25812994e88fa187af"
          }
        ]
      },
      "行业趋势｜本周样本观察": {
        "content": [
          "模型“会做”和“做成”不是同一回事。VTA 作者用视频生成规划、动作记忆和反馈控制连接视觉与动作；同类研究不能仅看视频是否符合指令。REDtech 介绍的 RednoteMT 还显示，在同一多源评估器上检索帮助判定可用与否，却没有同步改善四档精确评分。",
          "12 月 24 日 SHEIN 运营赛道在南京完成演示和技术答辩。主办方规则先做提交复现，决赛还包括延展任务；O4 小游戏需可运行且通过压测，通用规则由队伍自备模型、工具及算力。没有核实 O4 实际延展规则、获奖者或评委复跑的结果，优先推荐也不是录用。"
        ],
        "sources": [
          {
            "name": "VTA｜作者预印本 v2",
            "url": "https://arxiv.org/abs/2612.19032v2",
            "published_at": "2026-12-26",
            "basis": "论文12月11日首发、17日修订；日期为本周媒体解读",
            "capture_id": "793e3ce636e547df5bddc0230719f23e1809ba9f0986e91e02bbcc7fd15c2862"
          },
          {
            "name": "小红书 × 浙大｜RednoteMT 技术报告表3",
            "url": "https://arxiv.org/html/2612.06874v1",
            "published_at": "2026-12-21",
            "basis": "论文12月4日首发；日期为技术号解读",
            "capture_id": "ce6fdf8de114da4b739e94e65bf2c599f05d8455097b3fb6787b0dabd73094ad"
          },
          {
            "name": "SHEIN｜挑战赛规则与赛题",
            "url": "https://careers.shein.cn/AI-Challenge",
            "published_at": "2026-12-24",
            "basis": "既有主办方规则；日期为运营决赛"
          },
          {
            "name": "扬子晚报｜SHEIN 南京运营决赛",
            "url": "https://www.yangtse.com/news/jiangsu/nanjing/202612/t20261224_425789.html",
            "published_at": "2026-12-24",
            "basis": "会后报道；不推断O4奖项"
          }
        ]
      },
      "对快手雇主品牌的建议": {
        "content": [
          "岗位故事可以附一张候选人看得懂的团队卡：主管举一个新人会负责的任务，请一位已入职新人讲谁和他一起检查首次交付。把已有事实、承诺和待核实的资源支持分开；用候选人能否讲清这份工作来量理解度，不用阅读量替代招聘转化。",
          "大连理工 12 月 22 日的联合主办方复盘补充了快手 AI 未来创造者挑战赛 12 月 19 日的两类展示：《琉璃未央》将历史版画转为可进入的场景，RUN快跑用街道数据把图案转化为路线。建议创意组讲明保留了哪项原始表达，产品组用一份新图案和固定街道数据让评委试；这些是建议的验收方式，不是已证实的赛制。",
          "校园实践可借鉴“原样可复现”和“改一条规则后仍可用”两步：例如小游戏缩短一轮时长后，看计分和可玩性是否仍能保持。给选手相同基准资源及复核时间，和现场展示投票分开。"
        ],
        "sources": [
          {
            "name": "阿里巴巴集团招聘｜阿里星2027届见面会",
            "url": "https://mp.weixin.qq.com/s/6Ka2Wd1qFXKw34CYaVdn2A",
            "published_at": "2026-12-24",
            "basis": "招聘号正文摘要；12月21日活动",
            "capture_id": "6591a805e31297c2f4440d2ff6385c767ca2ed36f968b3f6ae290875e942c15c"
          },
          {
            "name": "中文科技资讯｜阿里星候选人交流",
            "url": "https://www.cwx.com.cn/net/202612/125836.html",
            "published_at": "2026-12-22",
            "basis": "同期公开报道；不视为独立验证招聘结果"
          },
          {
            "name": "大连理工大学｜快手 AI 未来创造者挑战赛成果发布",
            "url": "https://news.dlut.edu.cn/info/1011/162615.htm",
            "published_at": "2026-12-22",
            "basis": "联合主办方复盘；活动12月19日"
          },
          {
            "name": "SHEIN｜挑战赛规则与赛题",
            "url": "https://careers.shein.cn/AI-Challenge",
            "published_at": "2026-12-24",
            "basis": "既有主办方规则；日期为运营决赛"
          },
          {
            "name": "扬子晚报｜SHEIN 南京运营决赛",
            "url": "https://www.yangtse.com/news/jiangsu/nanjing/202612/t20261224_425789.html",
            "published_at": "2026-12-24",
            "basis": "会后报道；不推断O4奖项"
          }
        ]
      },
      "素材覆盖与证据边界": {
        "content": [
          "275 条原始记录、259 个采集 ID，242 个有基于正文的摘要。合并 17 条确认重复记录，保留 258 条，其中 29 条来自官方账号。17 个采集 ID 无正文依据。",
          "北京时间 12 月 21 日 00:00 至 12 月 27 日 20:00，右开。最近可证实快照是 12 月 27 日 19:53:03，距截稿 6 分 57 秒；不保证这段时间内的内容已收齐。24 个列出来源，23 个有采集状态、1 个归档；采集器记录 0 个错误不等于全网完整。日期按发文或所注明的独立核验口径，标题不替代正文。"
        ],
        "sources": []
      }
    }
  },
  "companies": [
    {
      "id": "tencent",
      "name": "腾讯",
      "color": "#176fd1",
      "summary": "研究方向有公开证据；组织调整另看公司回应。",
      "sections": {
        "本周动态": {
          "content": [
            "12 月 23 日腾讯招聘发布北大联合实验室揭牌消息；校方确认 12 月 19 日揭牌的 AI Infra 与 AI Systems 联合实验室。北大平台登记中 AI Infra 合作期限从 2026 年 4 月起，因此不把揭牌写成当周新成立或招人。",
            "12 月 24 日腾讯向媒体回应优图将调整组织，研究和业务融入业务体系，以加强研发与产品协同。该表述确认调整方向，不代表已验证具体团队去向、裁员数量或招聘计划。"
          ],
          "sources": [
            {
              "name": "腾讯招聘｜北大联合实验室揭牌",
              "url": "https://mp.weixin.qq.com/s/3y-kewPJ6rMs01NigIg50A",
              "published_at": "2026-12-23",
              "basis": "官方招聘号；正文摘要",
              "capture_id": "5c447f43dc2d99a6354cb632c5f3a4ad8223f820d1fedd0b1643b3da8149378f"
            },
            {
              "name": "北京大学计算机学院｜产学研合作沙龙",
              "url": "https://cs.pku.edu.cn/info/1263/7050.htm",
              "published_at": "2026-12-23",
              "basis": "校方复盘；活动为12月19日"
            },
            {
              "name": "北大科研平台登记｜联合研发平台",
              "url": "https://kjkfb.pku.edu.cn/xtcx/xqhz1/lhyfpt.htm",
              "published_at": "2026-12-23",
              "basis": "既有登记；日期按本周揭牌报道，不是登记日期"
            },
            {
              "name": "澎湃新闻｜腾讯回应优图组织调整",
              "url": "https://www.thepaper.cn/newsDetail_forward_34778175",
              "published_at": "2026-12-24",
              "basis": "媒体采访中的企业回应；不推断人员规模",
              "capture_id": "5b93c81f3ccd4fb54f41521ac52d1f3f6f1ebbcdee013dc6329b316a9fa5e475"
            }
          ]
        }
      },
      "takeaway": "联合科研内容让学生看见研究方向，再补一条经团队确认的真实工作例子，区分校企合作与职位开放。"
    },
    {
      "id": "bytedance",
      "name": "字节跳动",
      "color": "#00a6b2",
      "summary": "招聘号讲读者与员工故事；视频模型研究展示动作规划与执行差异。",
      "sections": {
        "本周动态": {
          "content": [
            "12 月 22 日招聘号出现年度读者调研和抖音校招选择标题，尚无正文，不能推断问卷内容和反馈。招聘号同日及字节范儿次日另发同题回流故事，保留两个账号实际记录；再投递不等于回流入职。",
            "12 月 26 日机器之心解读 Seed 等团队的 VTA。作者用视频规划形成动作记忆，再由视觉语言动作模型结合实际反馈控制机器人；约20小时是目标本体适配数据，不是从零训练总量。论文12月11日初稿、17日修订；五个未见真机任务的结果不代表所有机器人均可完成。",
            "本周另有吴永辉拟离职的媒体报道；截稿未见字节公开确认。只记为报道线索，不推断个人动机、模型水平或雇主吸引力变化。"
          ],
          "sources": [
            {
              "name": "字节跳动招聘｜年度读者调研",
              "url": "https://mp.weixin.qq.com/s/WET7ijI-lhJ5BxkyFtPhUg",
              "published_at": "2026-12-22",
              "basis": "仅标题线索；无正文",
              "capture_id": "1d74aebb0b7764668139c73e60af1b50d3b0910c1a587adaacbd3e122302c545"
            },
            {
              "name": "字节跳动招聘｜校招为什么选择加入抖音",
              "url": "https://mp.weixin.qq.com/s/wA2kRlQQ-xRBpGxmICZa9A",
              "published_at": "2026-12-22",
              "basis": "仅标题线索；无正文",
              "capture_id": "c3e2943978326cff7879ae52f4ac9c8c1f4bea915462465fe85fd19064d23a64"
            },
            {
              "name": "字节跳动招聘｜离开之后，他们为什么选择回到字节跳动",
              "url": "https://mp.weixin.qq.com/s/UDUeR_E6ze3H5xozJ2nXDQ",
              "published_at": "2026-12-22",
              "basis": "正文摘要；保留各账号独立发布",
              "capture_id": "335a25180d0bd048eb65bf0e8433b716fe06ed213358a7bd729cd5c8ee14b089"
            },
            {
              "name": "字节范儿｜同题回流故事",
              "url": "https://mp.weixin.qq.com/s/p3pRFUSvY3NtqrcnKwnYnA",
              "published_at": "2026-12-23",
              "basis": "正文摘要；跨账号同题，未认定重复",
              "capture_id": "0c24e412e0d2049fd05aaa475501a1941669d50bf7f3f433872e55e6fcf9fbd5"
            },
            {
              "name": "VTA｜作者预印本 v2",
              "url": "https://arxiv.org/abs/2612.19032v2",
              "published_at": "2026-12-26",
              "basis": "论文12月11日首发、17日修订；日期为本周媒体解读",
              "capture_id": "793e3ce636e547df5bddc0230719f23e1809ba9f0986e91e02bbcc7fd15c2862"
            },
            {
              "name": "澎湃新闻｜Seed 人事变动报道",
              "url": "https://m.thepaper.cn/newsDetail_forward_34780711",
              "published_at": "2026-12-25",
              "basis": "多信源媒体报道；公司未公开回应，不作确认事实",
              "capture_id": "9521c91fbaeebc835ed8290dbbef314e1a667a100a4c6b6311a7bb8dbaa5511d"
            }
          ]
        }
      },
      "takeaway": "人物故事与舆情研究都分清本人陈述、公司确认和推断，技术稿则分开“视频想到了”与“真机做到了”。"
    },
    {
      "id": "xiaohongshu",
      "name": "小红书",
      "color": "#e84057",
      "summary": "REDtech 讲夜间算力、翻译评估；招聘号本期未采到有发文日期的条目。",
      "sections": {
        "本周动态": {
          "content": [
            "12 月 22 日 REDtech 介绍推荐潮汐计算：用低峰算力提前处理部分候选，白天结合新行为过滤排序。一份试排只读，不占额度；冻结后持久工作流执行，第二天比对申报、预计、实际。1,800 万次是该例的目标与估算，并非实测交付。",
            "12 月 21 日技术号介绍早前 RednoteMT 论文。在同一多源 SFT–GRPO 评估器和 1,400 条人标样本上，检索使有效/无效分类准确率从70.86%到76.84%，四档精确一致率从50.00%到49.32%；单源对应配置两项均改善，不能把这个结果说成普遍取舍。"
          ],
          "sources": [
            {
              "name": "REDtech｜潮汐计算 Agent 原文",
              "url": "https://mp.weixin.qq.com/s/BeN6Oql2l9CWH57R5fsSFQ",
              "published_at": "2026-12-22",
              "basis": "官方技术号；结合公开全文镜像",
              "capture_id": "38cb3e72c4463b52ee088f97729026dabb9988a7769f494c34ced0a0d0234d2e"
            },
            {
              "name": "REDtech｜潮汐计算 Agent（原文转述）",
              "url": "https://www.aixq.cc/94535.html",
              "published_at": "2026-12-22",
              "basis": "公开全文镜像指向同一微信原文；非独立验证",
              "capture_id": "38cb3e72c4463b52ee088f97729026dabb9988a7769f494c34ced0a0d0234d2e"
            },
            {
              "name": "小红书 × 浙大｜RednoteMT 技术报告表3",
              "url": "https://arxiv.org/html/2612.06874v1",
              "published_at": "2026-12-21",
              "basis": "论文12月4日首发；日期为技术号解读",
              "capture_id": "ce6fdf8de114da4b739e94e65bf2c599f05d8455097b3fb6787b0dabd73094ad"
            }
          ]
        }
      },
      "takeaway": "做技术传播时，就用一份可回查的次日报告讲清谁决定目标、如何看完成量；做评测时保留不同评价维度。"
    },
    {
      "id": "alibaba",
      "name": "阿里巴巴",
      "color": "#ed8424",
      "summary": "阿里星让候选人接触主管与前辈；淘天用可点击方案缩小沟通差异。",
      "sections": {
        "本周动态": {
          "content": [
            "12 月 24 日招聘号回顾阿里星2027届见面会；同期报道确认12 月 21 日候选人与管理者交流，并与未来团队、已入职前辈接触。它提供了解研究方向和团队的机会，不是录用结果。",
            "12 月 21 日 InfoQ 访谈补充 TaoDesign 的商家营销案例：有无既有优惠对应不同弹窗与交互，设计师准备资产、产品经理提供可点击方案、工程师评估并实现。团队曾发现摘要压缩设计知识丢掉默认值、适用条件和状态联动，改为结构化规则按需组装。自动验收仍在探索，不能写成本案例两条路径均已自动验证。"
          ],
          "sources": [
            {
              "name": "阿里巴巴集团招聘｜阿里星2027届见面会",
              "url": "https://mp.weixin.qq.com/s/6Ka2Wd1qFXKw34CYaVdn2A",
              "published_at": "2026-12-24",
              "basis": "招聘号正文摘要；12月21日活动",
              "capture_id": "6591a805e31297c2f4440d2ff6385c767ca2ed36f968b3f6ae290875e942c15c"
            },
            {
              "name": "中文科技资讯｜阿里星候选人交流",
              "url": "https://www.cwx.com.cn/net/202612/125836.html",
              "published_at": "2026-12-22",
              "basis": "同期公开报道；不视为独立验证招聘结果"
            },
            {
              "name": "InfoQ｜淘宝研发体系访谈",
              "url": "https://www.infoq.cn/article/Ayev066zCxWVVyIE3NI7",
              "published_at": "2026-12-21",
              "basis": "参与者访谈；同一报道的网页版本",
              "capture_id": "dc94711cdae0860c900a65339ce4215eea9a06f287181d25812994e88fa187af"
            }
          ]
        }
      },
      "takeaway": "可在技术岗位访谈里让新人、导师分别讲一条真实路径；用具体状态和验收动作代替泛泛描述协作效率。"
    },
    {
      "id": "meituan",
      "name": "美团",
      "color": "#c49410",
      "summary": "新小美发布连接生活服务，招聘号出现大使与 Keeta 招聘标题。",
      "sections": {
        "本周动态": {
          "content": [
            "12 月 21 日美团公告新版小美上线，个人助理可按分项授权连接外部应用；公司介绍资金设置可调整或撤回，超限操作需确认。这里仅说明产品发布方描述，不是实测安全或履约成功率。",
            "12 月 23 日美团招聘发布2027全球校园大使招募和 Keeta 社招标题。当前没有正文依据，因此只登记两条不同招聘方向的线索，不补报名资格、时间和权益。"
          ],
          "sources": [
            {
              "name": "美团｜全新小美发布",
              "url": "https://www.meituan.com/news/NN26122228200276X",
              "published_at": "2026-12-21",
              "basis": "公司发布页；应用实际表现未测试",
              "capture_id": "9ceb31665bae4a0b88957a7523f892f181ab3bc9b94cf0822a6d2fdae669c370"
            },
            {
              "name": "美团招聘｜全球校园大使招募",
              "url": "https://mp.weixin.qq.com/s/3_MEFTbfbNowuPIT58VcEQ",
              "published_at": "2026-12-23",
              "basis": "仅标题线索；无正文",
              "capture_id": "2cc20a85e99b9035d90c3c755d0f88a7af33011d3afd963cb09dcec2b32eb6c3"
            },
            {
              "name": "美团招聘｜Keeta 社招",
              "url": "https://mp.weixin.qq.com/s/MA0plMProz06WuqPa8wyEQ",
              "published_at": "2026-12-23",
              "basis": "仅标题线索；无正文",
              "capture_id": "5fba999859b42aa528d4051ada02cbd2dc3fe41f012985c2c0a8c5f04ac2ea94"
            }
          ]
        }
      },
      "takeaway": "用一个具体生活任务讲清哪些步骤是建议、哪些真正执行、哪一步必须由人确认，再引出模型、工程、产品角色。"
    }
  ],
  "meta": "275 条原始记录、259 个采集 ID，242 个有基于正文的摘要。合并 17 条确认重复记录，保留 258 条，其中 29 条来自官方账号。17 个采集 ID 无正文依据。",
  "provenance": {
    "snapshot": "5faa3b4e26bca407fdced0476b1088e4345229f1",
    "snapshotGeneratedAt": "2026-12-27T11:53:03.000Z",
    "mainBaseline": "b44272fc2e9a17727ed859cdbcd03e8b33c5af16",
    "timezone": "Asia/Shanghai",
    "periodStart": "2026-12-21T00:00:00+08:00",
    "periodEndExclusive": "2026-12-27T20:00:00+08:00",
    "readSourceCount": 24,
    "totalSourceCount": 24,
    "activeSourceCount": 23,
    "rawArticleCount": 275,
    "captureIdCount": 259,
    "fullBodySummaryIdCount": 242,
    "articleCount": 258,
    "officialArticleCount": 29,
    "titleOnlyCount": 17,
    "duplicateCount": 17,
    "probableDuplicateGroups": 0,
    "collectorErrors": 0,
    "audit": "audit-W52/articles.json"
  }
};
