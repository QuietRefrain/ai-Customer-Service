import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/seed - Seed knowledge base with sample data for 星辰科技
export async function POST() {
  try {
    // Check if data already exists
    const existingCount = await db.knowledgeEntry.count();
    if (existingCount > 0) {
      return NextResponse.json({
        message: "Knowledge base already has data. Skipping seed.",
        count: existingCount,
      });
    }

    const sampleEntries = [
      {
        title: "星辰云平台简介",
        content:
          "星辰云平台是星辰科技推出的企业级云计算服务平台，提供计算、存储、网络、数据库等全方位云服务。平台采用分布式架构，支持弹性伸缩，具备99.99%的可用性保障。目前已在国内外部署了20+数据中心，服务超过10万家企业客户。",
        category: "产品介绍",
        tags: "云平台,云计算,企业服务",
      },
      {
        title: "星辰智能助手功能说明",
        content:
          "星辰智能助手是星辰科技开发的AI办公助手，集成了自然语言处理、智能问答、文档生成、数据分析等功能。支持中英文双语交互，可对接企业内部知识库，实现智能客服、智能文档处理等场景。企业版支持私有化部署，保障数据安全。",
        category: "产品介绍",
        tags: "AI助手,智能办公,自然语言处理",
      },
      {
        title: "星辰安全卫士产品特性",
        content:
          "星辰安全卫士是全方位的网络安全防护产品，包含防火墙、入侵检测、漏洞扫描、DDoS防护等模块。采用AI驱动的威胁识别引擎，可实现0秒响应已知威胁，5分钟内识别新型攻击。支持云端和本地混合部署模式。",
        category: "产品介绍",
        tags: "网络安全,防火墙,威胁检测,AI安全",
      },
      {
        title: "退货退款政策",
        content:
          "星辰科技产品退货退款政策如下：1. 软件产品：购买后7天内可申请全额退款，7-15天内可申请80%退款，超过15天不予退款。2. 硬件产品：购买后15天内可无理由退货，需保持商品完好及包装完整。3. 订阅服务：可随时取消订阅，已使用天数按比例扣除费用后退还剩余金额。4. 企业定制项目：按合同约定执行。退款将在审核通过后5个工作日内原路返回。",
        category: "售后服务",
        tags: "退货,退款,售后政策",
      },
      {
        title: "技术支持服务等级",
        content:
          "星辰科技提供三级技术支持服务：1. 基础版（免费）：工作日9:00-18:00在线支持，48小时响应时间。2. 专业版（付费）：7×12小时在线支持，4小时响应时间，包含季度巡检服务。3. 企业版（付费）：7×24小时在线支持，1小时响应时间，专属技术顾问，包含月度巡检和应急响应服务。所有版本均提供在线工单系统、知识库访问和社区论坛支持。",
        category: "售后服务",
        tags: "技术支持,服务等级,SLA",
      },
      {
        title: "常见故障排查指南",
        content:
          "星辰云平台常见故障排查步骤：1. 服务无法访问：首先检查网络连接，然后查看服务状态页面(status.xingchen.tech)，确认是否有维护公告。2. 性能下降：检查资源配置是否达到上限，查看监控面板的CPU/内存使用率，必要时进行弹性扩容。3. 数据库连接失败：检查数据库实例状态、连接数是否超限、白名单配置是否正确。4. API调用异常：检查API密钥是否有效、调用频率是否超限、请求参数是否合规。如以上步骤无法解决，请提交工单或拨打技术支持热线。",
        category: "技术支持",
        tags: "故障排查,运维,云平台",
      },
      {
        title: "星辰云API接入文档",
        content:
          "星辰云API采用RESTful风格设计，使用HTTPS协议通信。认证方式为API Key + Secret Key签名认证。请求频率限制：普通用户100次/分钟，高级用户1000次/分钟。返回格式统一为JSON，包含code(状态码)、message(描述)、data(数据)三个字段。SDK支持Java、Python、Node.js、Go四种语言。详细文档请访问：docs.xingchen.tech/api",
        category: "技术支持",
        tags: "API,开发文档,接入指南",
      },
      {
        title: "数据隐私保护政策",
        content:
          "星辰科技严格遵守《个人信息保护法》和《数据安全法》。我们承诺：1. 用户数据加密存储，传输采用TLS 1.3协议。2. 不会将用户数据出售或共享给第三方。3. 用户有权随时查看、导出、删除个人数据。4. 定期进行数据安全审计和渗透测试。5. 发生数据泄露事件将在72小时内通知受影响用户并上报监管部门。6. 境内数据境内存储，跨境传输需经安全评估。",
        category: "公司政策",
        tags: "数据安全,隐私保护,合规",
      },
      {
        title: "企业合作与渠道政策",
        content:
          "星辰科技渠道合作政策：1. 金牌合作伙伴：年销售额500万以上，享受40%折扣，专属客户经理，联合营销支持。2. 银牌合作伙伴：年销售额100万以上，享受30%折扣，技术培训支持。3. 认证合作伙伴：完成认证培训，享受20%折扣。4. 技术联盟伙伴：产品集成合作，联合解决方案开发。合作申请请发送邮件至：partner@xingchen.tech，审核周期为5个工作日。",
        category: "公司政策",
        tags: "合作伙伴,渠道政策,企业合作",
      },
      {
        title: "产品升级与维护公告",
        content:
          "星辰科技产品升级维护安排：1. 常规维护窗口：每周三凌晨2:00-4:00(北京时间)。2. 大版本升级：提前30天通知，提供灰度测试环境。3. 紧急安全补丁：即时部署，30分钟内完成。4. 维护期间保障：核心服务采用热更新，用户无感知；非核心服务最长中断不超过2小时。所有升级维护公告将通过邮件、短信和status.xingchen.tech同步发布。",
        category: "公司政策",
        tags: "升级维护,版本更新,公告",
      },
    ];

    const created = await db.knowledgeEntry.createMany({
      data: sampleEntries,
    });

    return NextResponse.json({
      message: "Knowledge base seeded successfully",
      count: created.count,
    });
  } catch (error) {
    console.error("Error seeding knowledge base:", error);
    return NextResponse.json(
      { error: "Failed to seed knowledge base" },
      { status: 500 }
    );
  }
}
