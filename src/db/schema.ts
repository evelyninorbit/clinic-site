import { date, jsonb, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { PostSection } from "@/data/types";

/*
 * 資料表定義（Drizzle ORM）。
 *
 * 這個檔案同時有兩個用途：
 * 1. 讓 TypeScript 知道每張表有哪些欄位、各是什麼型別（查詢結果會自動帶型別）
 * 2. drizzle-kit 會比對這個檔案和資料庫的差異，產生 migration（建表、加欄位的 SQL）
 *
 * 改了這個檔案之後要跑：npm run db:generate → npm run db:migrate
 */

/** 文章分類。pgEnum 會在資料庫建立一個列舉型別，存入其他字串會被資料庫拒絕 */
export const postCategory = pgEnum("post_category", ["最新消息", "衛教文章"]);

/** 文章狀態：draft 草稿／published 已發布 */
export const postStatus = pgEnum("post_status", ["draft", "published"]);

/** 後台管理員帳號（目前只有一組） */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  /** 永遠只存雜湊後的密碼（bcrypt），不存明碼 */
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  /** 網址代稱，例如 flu-vaccine-before-travel；unique 讓資料庫保證不會重複 */
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: postCategory("category").notNull(),
  status: postStatus("status").notNull().default("draft"),
  /**
   * 發布日期。mode: "string" 讓 Drizzle 直接回傳 "2026-12-01" 這種字串，
   * 不轉成 JavaScript 的 Date（Date 會帶時區，容易因為時差差一天）。
   * 草稿可以沒有日期，所以允許 null。
   */
  publishedAt: date("published_at", { mode: "string" }),
  coverSrc: text("cover_src").notNull(),
  coverAlt: text("cover_alt").notNull(),
  /**
   * 段落用 jsonb 整包存成一個欄位，而不是另外開一張 sections 表。
   * 原因：段落永遠跟著文章一起讀、一起存，也不需要單獨查詢某一段，
   * 存成 JSON 最簡單，而且順序天然保留。$type 告訴 TypeScript 裡面的形狀。
   */
  sections: jsonb("sections").$type<PostSection[]>().notNull(),
  /** 相關服務的 id 清單，例如 ["vaccination", "family-medicine"] */
  relatedServiceIds: jsonb("related_service_ids").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  /** $onUpdate：每次透過 Drizzle 更新這一列時，自動把 updatedAt 換成現在時間 */
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/** 從資料表推導出的型別：select 出來的一列長什麼樣子 */
export type PostRow = typeof posts.$inferSelect;
