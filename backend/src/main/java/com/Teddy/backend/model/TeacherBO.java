package com.Teddy.backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeacherBO { //這是跟業務邏輯有關，不是直接連資料庫，用來寫判斷是

    private String id;
    private String name;
    private String password; // 保留旧字段以保持向后兼容
    private String oldPassword; // 旧密码
    private String newPassword; // 新密码
    private String password; // 保留旧字段以保持向后兼容
    private String oldPassword; // 旧密码
    private String newPassword; // 新密码
    private String color;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append("id:" + id + ",");
        sb.append("password:" + password + ",");
        sb.append("oldPassword:" + oldPassword + ",");
        sb.append("newPassword:" + newPassword + ",");
        sb.append("color:" + color );
        return sb.toString();
    }
}