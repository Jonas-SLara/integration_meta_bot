import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { AppMeta } from "./appMeta.entity";
import { SupportSession } from "./supportSession.entity";
import { User } from "./user.entity";

/**
 * @author Jonas
 * @description Representação de uma conta na meta no meta business suit após a criação e configuração
 * do portfólio empresarial na meta feita por um usuario
 */

@Entity("account")
export class Account {

    @PrimaryGeneratedColumn()
    id!: number;

    @Column("varchar", {name: "account_name", length: 100})
    accountName!: string

    @Column("varchar", {name: "company_name", length: 100})
    companyName!: string

    @Column("varchar", {name: "cnpj", length: 18})
    cnpj!: string

    @Column("varchar", {name: "business_portfolio_id", length: 100, unique: true})
    businessPortfolioId!: string

    @Column("boolean", { name: "verified", default: false })
    verified!: boolean

    @Column("boolean", { name: "is_active", default: true })
    isActive!: boolean

    @Column("date", { name: "date_verified", nullable: true })
    dateVerified!: string | null

    @Column("varchar", {name: "email_contact", length: 255, nullable: true,})
    emailContact!: string | null

    @Column("varchar", {name: "phone_contact", length: 18, nullable: true,})
    phoneContact!: string | null

    @Column("varchar", { name: "site_contact", length: 255, nullable: true,})
    siteContact!: string | null

    @Column("varchar", {name: "cep", length: 14, nullable: true,})
    cep!: string | null

    @OneToMany(()=> AppMeta, (app)=> app.account, {
        eager: false
    })
    appMeta!: AppMeta[]

    @OneToMany(() => User, (user) => user.account, {
        eager: false
    })
    users!: User[]

    @OneToMany(() => SupportSession, (session) => session.account)
    supportSessions!: SupportSession[]


    @CreateDateColumn({ name: "created_at" })
    createdAt!: Date

    @UpdateDateColumn({ name: "update_at" })
    updateAt!: Date
}
