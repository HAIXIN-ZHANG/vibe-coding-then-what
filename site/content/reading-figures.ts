import { localAnnotations } from './local-edition.ts';
import { createHash } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import type { LoadedChapter } from './load-book.ts';
import { chapterNumber } from './manifest.ts';
import { nodeText } from './markdown.ts';

type FigureAnnotation = {
  filename: string;
  sha256: string;
  line: number;
  nodeType: 'code' | 'paragraph';
  place: 'before' | 'after';
  starts: string;
  caption: string;
  alt: string;
  originalLabel?: string;
};

export type ReadingFigure = {
  url: string;
  number: string;
  caption: string;
  alt: string;
  svg: string;
  place: FigureAnnotation['place'];
  originalLabel?: string;
};

// Reviewed T-011 art. Only byte-pinned SVGs are eligible for inline rendering.
const annotations: Readonly<Partial<Record<string, {
  sourceHash: string;
  figures: readonly FigureAnnotation[];
}>>> = {
  "G01": {
    "sourceHash": "85df9e451d0cb25b071dff7e1353a6a261ed0c30dd77a037f8d5895e93bd7ca1",
    "figures": [
      {
        "filename": "browser-service-database.svg",
        "sha256": "2b2d66dcf045b59b83768ee97983055f842dce3519bfa4a37b337aa4fc38e4c2",
        "line": 33,
        "nodeType": "code",
        "place": "before",
        "starts": "浏览器中的页面",
        "caption": "图 1-1　页面把请求交给应用服务，服务按权限和规则操作数据库，再把结果交回页面。",
        "alt": "由上到下是浏览器中的页面、应用服务和业务数据库。页面发出 HTTP 请求并显示反馈，应用服务判断权限、执行报名规则并操作数据库，数据库保存和读取报名记录。数据库先把结果返回应用服务，服务再把结果返回页面。",
        "originalLabel": "查看原文文字图（搜索、报名与查询）"
      },
      {
        "filename": "enrolment-response-lost.svg",
        "sha256": "78362d53c5c0c803efc2d323250f8d8f180eef9616af91a5c2b844d15747dfde",
        "line": 84,
        "nodeType": "code",
        "place": "before",
        "starts": "先后顺序",
        "caption": "图 1-2　成功响应丢在路上。名单里已有 R17，浏览器仍未确认报名结果。",
        "alt": "左栏是浏览器，右栏是应用服务与数据库。浏览器提交报名并等待。服务收到请求、通过检查并写入报名记录。成功响应从服务返回浏览器的途中丢失。等待结束后，浏览器仍未确认，名单里已有 R17。"
      },
      {
        "filename": "enrolment-page-states.svg",
        "sha256": "561440c561b8cbabb5456725c7afebfe197f1efee00b93c7b2d088656d164736",
        "line": 154,
        "nodeType": "code",
        "place": "before",
        "starts": "提交前",
        "caption": "图 1-3　页面根据已确认的报名状态给出反馈。本次提交被拒时说明原因，当前状态不明时先查询。",
        "alt": "用户从提交前进入等待结果。确认有有效报名时，页面显示已报名。本次提交未获接受时，页面说明拒绝原因，不清楚是否已报名时先查询。状态仍未确认时，页面提示待确认并提供查询方式。"
      }
    ]
  },
  "F01": {
    "sourceHash": "833d20da8d946635221af05e264d506cc9e5d5692c24b75fccb2812cd57b854d",
    "figures": [
      {
        "filename": "title-to-screen.svg",
        "sha256": "677f963886556450dc6db1caae8b769300ee6b360077ce4d527ea6bde45aea46",
        "line": 75,
        "nodeType": "code",
        "place": "before",
        "starts": "HTML → DOM",
        "caption": "图 2-1　浏览器结合文档和样式规则，算出标题的位置，再绘制、合成并呈现画面。",
        "alt": "HTML 形成 DOM，CSS 提供样式规则。两者汇入计算适用样式，之后确定几何位置、绘制视觉内容，最后合成并呈现画面。"
      },
      {
        "filename": "resource-execution-screen.svg",
        "sha256": "f638bd05098f0e4377910412920ae03dc9b516ce3ee25b99b34d28e85ad76aa3",
        "line": 130,
        "nodeType": "code",
        "place": "before",
        "starts": "资源：",
        "caption": "图 2-2　异步搜索的一种可能顺序。横向表示先后，间距只用于排版。",
        "alt": "从左往右看三行。资源发出请求、等待结果、收到返回。发起请求的函数暂停等待，主线程可以做其他工作，之后处理返回的结果并修改 DOM。等待期间旧画面持续，屏幕在可以呈现时更新。"
      },
      {
        "filename": "search-feedback-without-a-frame.svg",
        "sha256": "e1bec6293a6d6847237866041b284eb874d7e62d0f10ad6d4e194f86c256dfe8",
        "line": 142,
        "nodeType": "paragraph",
        "place": "after",
        "starts": "回到眼前的搜索",
        "caption": "图 2-3　这次同步搜索先写入“正在搜索”，又在呈现前改成“搜索完成”，屏幕随后显示完成。",
        "alt": "左列是 DOM，右列是屏幕。代码先把“正在搜索”写入 DOM，然后持续同步筛选，再写入结果并把提示改成“搜索完成”。两次写入之间没有绘制机会，屏幕保持旧画面。处理结束并可以呈现时，屏幕显示“搜索完成”。"
      }
    ]
  }
};

const previewAnnotations: typeof annotations = localAnnotations;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const filePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*\.svg$/;

export async function loadReadingFigures(chapter: LoadedChapter, root = process.cwd()): Promise<ReadonlyMap<number, ReadingFigure>> {
  if (chapter.markdownFigures?.size) return new Map();
  const { id, slug, locale, sha256 } = chapter.entry;
  const annotation = chapter.entry.localPreview ? previewAnnotations[id] : annotations[id];
  if (locale !== 'zh' || !annotation) return new Map();
  if (annotation.sourceHash !== sha256) throw new Error(`Figure placements require the reviewed source: ${id}`);
  const ordinal = chapterNumber(chapter.entry);
  if (ordinal === undefined || !slugPattern.test(slug)) throw new Error(`Invalid figure chapter: ${id}`);

  const publicRoot = path.join(await realpath(root), 'site', 'public');
  if (await realpath(publicRoot) !== publicRoot) throw new Error('Figure directory must be within the site');
  const paths = await Promise.all(annotation.figures.map(async (figure, order): Promise<[number, ReadingFigure]> => {
    const number = `${ordinal}-${order + 1}`;
    const { filename, caption, alt, place, originalLabel } = figure;
    if (!filePattern.test(filename) || !alt.trim() || !caption.startsWith(`图 ${number}\u3000`)) {
      throw new Error(`Invalid figure annotation: ${filename}`);
    }

    const localPath = path.join(publicRoot, 'figures', slug, filename);
    if (await realpath(localPath) !== localPath) throw new Error(`Figure resolves outside its approved path: ${filename}`);
    const bytes = await readFile(localPath);
    if (createHash('sha256').update(bytes).digest('hex') !== figure.sha256) {
      throw new Error(`Reviewed SVG hash mismatch: ${filename}`);
    }
    const index = chapter.tree.children.findIndex(node => (
      node.position?.start.line === figure.line && node.type === figure.nodeType &&
      nodeText(node).startsWith(figure.starts)
    ));
    if (index === -1) throw new Error(`Missing figure passage: ${filename}`);
    return [index, {
      url: `/figures/${slug}/${filename}`, number, caption, alt, place, originalLabel,
      svg: bytes.toString('utf8'),
    }];
  }));

  const placements = new Map(paths);
  if (placements.size !== annotation.figures.length) throw new Error(`Duplicate figure placements: ${id}`);
  return placements;
}
