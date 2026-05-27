import type { CanonicalColumnKey } from "./types";

export const COLUMN_ALIASES: Record<CanonicalColumnKey, string[]> = {
  positionName: [
    "position name",
    "position",
    "role",
    "office",
    "job title",
    "title",
    "chức vụ",
    "tên vị trí",
    "tên chức vụ",
    "vị trí",
    "vai trò",
    "chức danh",
    "ban",
    "ban ứng cử",
    "ban tranh cử",
    "đơn vị"
  ],
  positionDescription: [
    "position description",
    "role description",
    "office description",
    "mô tả vị trí",
    "mô tả chức vụ",
    "mô tả ban",
    "giới thiệu vị trí",
    "position desc"
  ],
  candidateName: [
    "candidate name",
    "candidate",
    "full name",
    "họ tên",
    "họ và tên",
    "tên ứng viên",
    "ứng viên",
    "tên"
  ],
  candidateDescription: [
    "candidate description",
    "candidate desc",
    "description",
    "bio",
    "profile",
    "summary",
    "mô tả ứng viên",
    "tiểu sử",
    "giới thiệu",
    "mô tả",
    "thông tin",
    "nội dung",
    "chi tiết"
  ],
  candidateImage: [
    "candidate image",
    "image",
    "avatar",
    "photo",
    "picture",
    "link ảnh",
    "ảnh",
    "ảnh ứng viên",
    "hình",
    "hình ảnh",
    "url ảnh",
    "image url",
    "photo url",
    "link image"
  ]
};

export const POSITION_KEYWORDS = [
  "chủ tịch",
  "phó chủ tịch",
  "bí thư",
  "phó bí thư",
  "ủy viên",
  "trưởng ban",
  "phó ban",
  "ban chấp hành",
  "ban truyền thông",
  "ban đối ngoại",
  "ban học thuật",
  "president",
  "vice president",
  "secretary",
  "vice secretary",
  "chairperson",
  "head",
  "leader"
];

export const GARBAGE_VALUES = [
  "ghi chú",
  "note",
  "notes",
  "test",
  "demo",
  "---",
  "sheet",
  "example"
];